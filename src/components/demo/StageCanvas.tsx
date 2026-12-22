import { Canvas, type CanvasProps } from "@react-three/fiber";
import { useMemo, type ReactNode } from "react";
import { WebGLFallback } from "@/components/demo/WebGLFallback";
import { detectWebGL } from "@/lib/webgl";

interface StageCanvasProps {
  children: ReactNode;
  fallbackTitle: string;
  fallbackDetail: string;
  camera?: CanvasProps["camera"];
  orthographic?: boolean;
}

export function StageCanvas({
  children,
  fallbackTitle,
  fallbackDetail,
  camera,
  orthographic,
}: StageCanvasProps) {
  const webgl = useMemo(() => detectWebGL(), []);
  if (!webgl) {
    return <WebGLFallback title={fallbackTitle} detail={fallbackDetail} />;
  }

  return (
    <div className="fg-stage relative h-[320px] overflow-hidden">
      <Canvas
        dpr={[1, 1.75]}
        orthographic={orthographic}
        camera={camera ?? { position: [4.2, 3.2, 5.4], fov: 45 }}
        gl={{ antialias: true, alpha: false }}
      >
        <color attach="background" args={["#1a1d1b"]} />
        {children}
      </Canvas>
    </div>
  );
}
