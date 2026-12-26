import type { Source } from "@/types/fieldguide";

export const sources: Source[] = [
  {
    title: "Controlling distortion when scaling",
    by: "Adobe",
    href: "https://help.adobe.com/en_US/as3/dev/WS5b3ccc516d4fbf351e63e3d118a9b8e309-7fdd.html",
    note: "9-slice scaling in Flash: the corners keep their size, the edges stretch one way, the center both ways.",
  },
  {
    title: "border-image-slice",
    by: "MDN contributors",
    href: "https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/border-image-slice",
    note: "How CSS cuts an image into four corners, four edges and a center to draw a border.",
  },
  {
    title: "Drawables overview",
    by: "Android Developers",
    href: "https://developer.android.com/develop/ui/views/graphics/drawables",
    note: "See NinePatch drawables: a PNG whose one-pixel border marks which parts may stretch.",
  },
];
