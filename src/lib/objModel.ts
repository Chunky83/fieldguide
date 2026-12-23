import type { Mesh } from "three";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";

export function readObj(text: string) {
  const [mesh] = new OBJLoader().parse(text).children as Mesh[];
  return mesh.geometry;
}
