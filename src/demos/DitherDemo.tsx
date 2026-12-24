import { useThree } from "@react-three/fiber";
import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { ShaderCode } from "@/components/demo/ShaderCode";
import { StageCanvas } from "@/components/demo/StageCanvas";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { blend, hexToRgb, shaderColor } from "@/lib/color";
import { dither } from "@/shaders/dither";

const MODES = { None: 0, "Bayer 4x4": 1, Noise: 2 };
const NUDGES: Record<string, [x: number, y: number]> = {
  ArrowLeft: [-0.06, 0],
  ArrowRight: [0.06, 0],
  ArrowUp: [0, 0.1],
  ArrowDown: [0, -0.1],
};

const LESSONS = {
  None: "Nothing hides the steps between shades, so you see hard bands.",
  "Bayer 4x4": "A fixed 4x4 pattern mixes neighboring shades, so your eye sees more of them than there are.",
  Noise: "Random noise breaks the bands up, like film grain.",
};

function Picture({ light }: { light: { x: number; y: number } }) {
  const { values } = useSandbox("dithering");
  const { size, gl } = useThree();
  const ratio = gl.getPixelRatio();
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        {...dither}
        uniforms={{
          uLevels: { value: values.levels },
          uMode: { value: MODES[values.mode] },
          uScene: { value: values.scene === "Gradient" ? 1 : 0 },
          uPixel: { value: values.pixel * ratio },
          uResolution: { value: [size.width * ratio, size.height * ratio] },
          uPointer: { value: [light.x, light.y] },
          uInk: { value: shaderColor(values.ink) },
        }}
      />
    </mesh>
  );
}

const HOME = { x: 0.34, y: 0.78 };

export default function DitherDemo() {
  const { values, resets } = useSandbox("dithering");
  const { levels, ink, mode } = values;
  const [light, setLight] = useState(HOME);
  const [seen, setSeen] = useState(resets);
  // This page has no camera to send home on Reset. What it keeps for itself is the light.
  if (seen !== resets) {
    setSeen(resets);
    setLight(HOME);
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    setLight({
      x: (event.clientX - box.left) / box.width,
      y: 1 - (event.clientY - box.top) / box.height,
    });
  }

  function nudge(event: KeyboardEvent) {
    const step = NUDGES[event.key];
    if (!step) return;
    event.preventDefault();
    const inside = (value: number) => Math.min(1, Math.max(0, value));
    setLight(({ x, y }) => ({ x: inside(x + step[0]), y: inside(y + step[1]) }));
  }

  return (
    <div className="flex flex-col gap-3">
      <StageCanvas
        label={`A ${values.scene.toLowerCase()} drawn with only ${levels} shades.`}
        hint="Move the light with the pointer or the arrow keys"
        orbit={false}
        background="#000000"
        onPointerMove={follow}
        onKeyDown={nudge}
      >
        <Picture light={light} />
      </StageCanvas>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div aria-hidden className="flex h-6 w-40 overflow-hidden rounded-md">
          {Array.from({ length: levels }, (_, i) => (
            <span
              key={i}
              className="flex-1"
              style={{
                background: `rgb(${blend(hexToRgb(ink), [0, 0, 0], i / (levels - 1)).join(" ")})`,
              }}
            />
          ))}
        </div>
        <p className="fg-note flex-1 basis-60">
          Every pixel above is one of these {levels} shades. {LESSONS[mode]}
        </p>
      </div>
      <ShaderCode parts={{ Picture: dither }} />
    </div>
  );
}
