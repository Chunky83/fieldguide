import { live, range, sandbox, toggle } from "@/lib/params";

export const settings = sandbox({
  params: {
    delay: range("Server answers after", { min: 0, max: 3, step: 0.1, initial: 1.2, unit: " s" }),
    fails: toggle("Requests fail", false),
    pending: toggle("Mark what is unsaved", true, {
      hint: "Off: a change looks saved, so a failure comes as a surprise.",
    }),
  },
  presets: {
    "Fast network": { delay: 0.2, fails: false },
    "Slow network": { delay: 2.5, fails: false },
    Flaky: { delay: 1.2, fails: true },
  },
  prompt: (v, t) => {
    const wait = v.delay === 0 ? live`${"it answers at once"}` : live`about ${t.delay}`;
    const mark = v.pending
      ? live`${"Mark it as unsaved"} until the answer arrives.`
      : live`${"Let it look final at once, with no unsaved mark"}.`;
    const flaky = v.fails ? live` ${"Requests are failing right now, so test that path first"}.` : live``;
    return live`Make this update optimistic: show the change the moment it is pressed, without waiting for the server (${wait} here). ${mark} If the request fails, put the old state back, say what went wrong next to the item, and offer Try again.${flaky} Never do this for payments or anything that cannot be taken back.`;
  },
});
