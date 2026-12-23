import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { Vector3 } from "three";

// Always the same object, updated before each draw, so a shader uniform can hold on to it.
export function useViewPosition(): Vector3 {
  const view = useMemo(() => new Vector3(), []);
  useFrame(({ camera }) => {
    view.copy(camera.position);
  });
  return view;
}
