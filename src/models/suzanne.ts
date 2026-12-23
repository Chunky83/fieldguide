import { readObj } from "@/lib/objModel";
import source from "@/models/suzanne.obj?raw";

// The test model that comes with Blender, in the middle and about as large as the other shapes.
export const suzanne = readObj(source).center().scale(1.25, 1.25, 1.25);

// Seven groups of triangles, so a scene can paint it in the colors of the rainbow.
export const BANDS = 7;
const corners = suzanne.getAttribute("position").count;
const band = Math.floor(corners / 3 / BANDS) * 3;
for (let i = 0; i < BANDS; i++) {
  suzanne.addGroup(i * band, i < BANDS - 1 ? band : corners - i * band, i);
}
