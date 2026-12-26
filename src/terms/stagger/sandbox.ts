import { choice, live, range, sandbox } from "@/lib/params";
import { columns, steps as staggerSteps, total as staggerTotal } from "./model";

export const settings = sandbox({
  params: {
    delay: range("Delay between items", { min: 0, max: 200, step: 10, initial: 60, unit: "ms" }),
    duration: range("Each item takes", { min: 100, max: 800, step: 50, initial: 300, unit: "ms" }),
    count: range("Number of items", { min: 3, max: 12, step: 1, initial: 6 }),
    from: choice("Starts from", ["First", "Last", "Center", "Edges"], "First"),
    layout: choice("Layout", ["List", "Grid"], "List"),
  },
  presets: {
    "Snappy list": { delay: 40, duration: 250, count: 5, from: "First", layout: "List" },
    Ripple: { delay: 50, duration: 300, count: 12, from: "Center", layout: "Grid" },
    "Too slow": { delay: 200, duration: 600, count: 12, from: "First", layout: "List" },
  },
  prompt: (v, t) => {
    const length = staggerTotal(v.delay, v.duration, staggerSteps(v.count, v.from, v.layout));
    const group = live`the ${t.count} items in a ${v.layout === "List" ? "list" : `${columns(v.count)}-column grid`}`;
    const time = live`The whole entrance takes ${`${length}ms`}`;
    if (v.delay === 0) {
      return live`Bring in ${group} with ${"no stagger"}: they all fade and rise together over ${t.duration} with a strong ease-out. ${time}; show everything at once for people who ask for reduced motion.`;
    }
    const order =
      v.layout === "List"
        ? {
            First: live`${t.delay} after the one before, from the ${"first"} item on`,
            Last: live`${t.delay} after the one before, from the ${"last"} item back`,
            Center: live`${t.delay} later for each step out from the ${"middle"} of the list`,
            Edges: live`${t.delay} later for each step in from ${"both ends"} of the list`,
          }
        : {
            First: live`${t.delay} later for every row or column it sits from the ${"first, top-left"} tile`,
            Last: live`${t.delay} later for every row or column it sits from the ${"last"} tile`,
            Center: live`${t.delay} later for every row or column it sits farther out from the ${"middle"}, so the entrance ripples outward`,
            Edges: live`${t.delay} later for every row or column it sits in from the ${"corners"}, so the entrance closes in on the middle`,
          };
    const end =
      length > 1000
        ? live`, ${"longer than the second people will gladly wait"}. Show everything at once for people who ask for reduced motion.`
        : live`; keep it ${length < 1000 ? "under" : "within"} a second, and show everything at once for people who ask for reduced motion.`;
    return live`Stagger the entrance of ${group}: each fades and rises over ${t.duration} with a strong ease-out, and starts ${order[v.from]}. ${time}${end}`;
  },
});
