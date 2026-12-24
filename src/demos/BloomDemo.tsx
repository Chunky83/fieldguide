import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo } from "react";
import {
  BufferGeometry,
  Camera,
  Color,
  Float32BufferAttribute,
  HalfFloatType,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
} from "three";
import { CurvePlot } from "@/components/demo/CurvePlot";
import { ShaderCode } from "@/components/demo/ShaderCode";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { blurSteps, gaussianWeights, KNEE, kneeWeight, MATTE_PEAK, matteGlow } from "@/lib/bloom";
import { add, blur, brightPass } from "@/shaders/bloom";

// Scene light, where 1 is white. The screen sits just over it, the others far beyond.
const RING = new Color("#22d3ee").multiplyScalar(4);
const BULB = new Color("#ffc36b").multiplyScalar(7);
const NEON = new Color("#ff3d9a").multiplyScalar(3.5);
const SCREEN = new Color("#7dd3fc").multiplyScalar(1.2);

const SCENE = "A dark scene: a glowing ring, a bulb, a neon tube, a dim screen, a glossy ball and a gray block.";

type Show = "Final" | "Bright parts" | "Glow only";

const BLOCK = {
  "Bright parts": {
    none: "The gray block is not bright enough, so it is black here.",
    faint: "The threshold is just below the lit gray block, so only its brightest side comes through, dimly.",
    full: "The threshold is well below the lit gray block, so it comes through too.",
  },
  "Glow only": {
    none: "The gray block adds nothing to it.",
    faint: "The gray block adds only a trace to it.",
    full: "The gray block adds to it too, because the threshold is so low.",
  },
  Final: {
    none: "Lamps and hot highlights glow. The gray block is not bright enough, so it stays crisp.",
    faint: "The threshold is just below the lit gray block, so only its brightest side begins to glow.",
    full: "The threshold is well below the lit gray block, so the matte surface glows too.",
  },
};

function caption({ threshold, strength, show }: { threshold: number; strength: number; show: Show }) {
  const block = BLOCK[show][matteGlow(threshold)];
  if (show === "Bright parts") {
    return `This is all that passes the threshold. Strength and Spread don’t change this step. ${block}`;
  }
  if (strength === 0) return "At a strength of 0 nothing is added back, so there is no glow.";
  if (show === "Glow only") {
    return `This is the blurred light by itself, as strong as it will be added to the scene. ${block}`;
  }
  return strength < 0.5 ? `${block} At this strength all of it is faint.` : block;
}

function BloomPass({ threshold, strength, radius, show }: {
  threshold: number;
  strength: number;
  radius: number;
  show: Show;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const pass = useMemo(() => {
    const triangle = new BufferGeometry();
    triangle.setAttribute("position", new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    triangle.setAttribute("uv", new Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    const material = (shader: typeof add, uniforms: ShaderMaterial["uniforms"]) =>
      new ShaderMaterial({ ...shader, uniforms, depthTest: false, depthWrite: false });
    const small = () => new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });
    const quad = new Mesh(triangle);
    quad.frustumCulled = false;
    const stage = new Scene();
    stage.add(quad);
    return {
      triangle,
      quad,
      stage,
      camera: new Camera(),
      size: new Vector2(),
      // Half floats keep what is brighter than white, which the bright pass is looking for.
      scene: new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 }),
      first: small(),
      second: small(),
      bright: material(brightPass, {
        uScene: { value: null },
        uThreshold: { value: 0 },
        uKnee: { value: KNEE },
      }),
      blur: material(blur, {
        uImage: { value: null },
        uStep: { value: new Vector2() },
        uWeights: { value: gaussianWeights() },
      }),
      add: material(add, {
        uScene: { value: null },
        uGlow: { value: null },
        uSceneAmount: { value: 1 },
        uStrength: { value: 0 },
      }),
    };
  }, []);

  useEffect(
    () => () => {
      for (const part of [pass.triangle, pass.scene, pass.first, pass.second, pass.bright, pass.blur, pass.add]) {
        part.dispose();
      }
    },
    [pass],
  );

  // The stage draws only when asked, and these settings move nothing in the scene.
  useEffect(() => invalidate(), [threshold, strength, radius, show, invalidate]);

  // A priority above 0 hands the drawing over to this function.
  useFrame(({ gl, scene, camera }) => {
    // A narrow stage steps back, so that the ring and the tube stay in the picture.
    const zoom = Math.min(1, gl.domElement.width / gl.domElement.height / 1.45);
    if (camera.zoom !== zoom) {
      camera.zoom = zoom;
      (camera as PerspectiveCamera).updateProjectionMatrix();
    }
    const { x: width, y: height } = gl.getDrawingBufferSize(pass.size);
    const half = [Math.max(1, Math.round(width / 2)), Math.max(1, Math.round(height / 2))] as const;
    pass.scene.setSize(width, height);
    pass.first.setSize(...half);
    pass.second.setSize(...half);

    const draw = (material: ShaderMaterial, to: WebGLRenderTarget | null) => {
      pass.quad.material = material;
      gl.setRenderTarget(to);
      gl.render(pass.stage, pass.camera);
    };

    gl.setRenderTarget(pass.scene);
    gl.render(scene, camera);

    pass.bright.uniforms.uScene.value = pass.scene.texture;
    pass.bright.uniforms.uThreshold.value = threshold;
    draw(pass.bright, pass.first);

    if (show !== "Bright parts") {
      const { uImage, uStep } = pass.blur.uniforms;
      for (const gap of blurSteps(radius, gl.getPixelRatio())) {
        uImage.value = pass.first.texture;
        uStep.value.set(gap / half[0], 0);
        draw(pass.blur, pass.second);
        uImage.value = pass.second.texture;
        uStep.value.set(0, gap / half[1]);
        draw(pass.blur, pass.first);
      }
    }

    pass.add.uniforms.uScene.value = pass.scene.texture;
    pass.add.uniforms.uGlow.value = pass.first.texture;
    pass.add.uniforms.uSceneAmount.value = show === "Final" ? 1 : 0;
    pass.add.uniforms.uStrength.value = show === "Bright parts" ? 1 : strength;
    draw(pass.add, null);
  }, 1);

  return null;
}

function NightScene() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[2.5, 4, 3]} intensity={2.6} color="#dbe4ff" />
      <pointLight position={[-1.3, 0.9, 0]} intensity={1.4} color="#22d3ee" />
      <pointLight position={[0.3, 1.75, -0.9]} intensity={2} color="#ffc36b" />
      <pointLight position={[1.95, 0.9, 0.05]} intensity={0.8} color="#ff3d9a" />

      <mesh position-y={-0.08}>
        <cylinderGeometry args={[3.1, 3.1, 0.16, 96]} />
        <meshStandardMaterial color="#2b3449" roughness={0.95} />
      </mesh>

      <mesh position={[-1.35, 0.88, -0.35]} rotation-y={0.4}>
        <torusGeometry args={[0.72, 0.065, 24, 128]} />
        <meshBasicMaterial color={RING} />
      </mesh>

      <mesh position={[0.25, 0.8, -1.2]}>
        <cylinderGeometry args={[0.025, 0.025, 1.6, 16]} />
        <meshStandardMaterial color="#596177" roughness={0.6} />
      </mesh>
      <mesh position={[0.25, 1.72, -1.2]}>
        <sphereGeometry args={[0.13, 32, 32]} />
        <meshBasicMaterial color={BULB} />
      </mesh>

      <mesh position={[2, 0.86, -0.35]} rotation-z={-0.28}>
        <capsuleGeometry args={[0.055, 1.5, 8, 24]} />
        <meshBasicMaterial color={NEON} />
      </mesh>

      <mesh position={[0.1, 0.38, 0.25]} rotation-y={0.55}>
        <boxGeometry args={[0.95, 0.76, 0.8]} />
        <meshStandardMaterial color="#d2d5dc" roughness={1} />
      </mesh>

      <mesh position={[-0.85, 0.24, 1.3]} rotation={[-0.2, 0.3, 0]}>
        <boxGeometry args={[0.66, 0.42, 0.05]} />
        <meshBasicMaterial color={SCREEN} />
      </mesh>

      <mesh position={[1.1, 0.36, 1]}>
        <sphereGeometry args={[0.36, 64, 64]} />
        <meshStandardMaterial color="#5b658c" roughness={0.2} metalness={0.9} />
      </mesh>
    </>
  );
}

export default function BloomDemo() {
  const { values } = useSandbox("bloom");
  const { threshold, strength, radius, show } = values;
  const limit = threshold.toFixed(2);
  const kept = useCallback((brightness: number) => kneeWeight(brightness, threshold), [threshold]);

  const steps = [
    { id: "Bright parts", title: "1. Keep", text: `what is brighter than ${limit}` },
    { id: "Glow only", title: "2. Blur", text: `it, with a spread of ${radius}` },
    { id: "Final", title: "3. Add", text: `it back at ${strength.toFixed(1)} times strength` },
  ];

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas
        label={`${SCENE} Showing: ${show.toLowerCase()}.`}
        className="md:fg-tall"
        camera={{ position: [0, 2.7, 5.7], fov: 40 }}
        orbit={{ target: [0, 0.6, 0], minPolarAngle: 0.5, maxPolarAngle: 1.5 }}
      >
        <NightScene />
        <BloomPass {...values} />
      </StageCanvas>
      <ol aria-label="The three steps of bloom" className="grid grid-cols-3 gap-2">
        {steps.map(({ id, title, text }) => (
          <li
            key={id}
            aria-current={show === id ? "step" : undefined}
            className="fg-note border-t-2 border-[var(--fg-border)] pt-1.5 aria-[current]:border-[var(--fg-accent)] aria-[current]:text-[var(--fg-text)]"
          >
            <span className="font-medium text-[var(--fg-text)]">{title}</span> {text}
          </li>
        ))}
      </ol>
      <p className="fg-note">{caption(values)}</p>
      <CurvePlot
        title="How much of a pixel joins the glow"
        curve={kept}
        domain={[0, 2]}
        max={1}
        marker={MATTE_PEAK}
        ends={["Black", "Twice as bright as white"]}
        read={(brightness, share) => {
          const what = brightness === MATTE_PEAK ? "Gray block, at" : "Brightness";
          return `${what} ${brightness.toFixed(2)}: ${Math.round(share * 100)}% kept`;
        }}
      />
      <ShaderCode parts={{ "Bright pass": brightPass, Blur: blur, Add: add }} />
    </div>
  );
}
