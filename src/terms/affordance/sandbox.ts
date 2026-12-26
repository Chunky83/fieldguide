import { live, sandbox, toggle } from "@/lib/params";

const list = new Intl.ListFormat("en-GB");

export const settings = sandbox({
  params: {
    border: toggle("Border", true),
    shadow: toggle("Shadow", true),
    lift: toggle("Hover lift", true, { hint: "A thing rises a little when your pointer is over it." }),
    cursor: toggle("Pointer cursor", true),
    icon: toggle("Icon", true),
    focus: toggle("Focus ring", true, { hint: "The outline that shows keyboard users where they are. Keep it." }),
  },
  presets: {
    Clear: { border: true, shadow: true, lift: true, cursor: true, icon: true, focus: true },
    Hidden: { border: false, shadow: false, lift: false, cursor: false, icon: false, focus: false },
    "Flat but fair": { border: true, shadow: false, lift: false, cursor: true, icon: true, focus: true },
  },
  prompt: (v) => {
    const cues = [
      v.border && "border",
      v.shadow && "shadow",
      v.lift && "hover lift",
      v.cursor && "pointer cursor",
      v.icon && "icon",
      v.focus && "focus ring",
    ].filter((cue): cue is string => Boolean(cue));
    const signs = cues.length
      ? live`Add clear signifiers so those actions are discoverable: ${list.format(cues)}.`
      : live`${"Add no signifiers yet"}, so I can test how hard the actions are to find.`;
    return live`Separate affordance from signifiers. Keep the real affordances: the control can be clicked, dragged or edited. ${signs}`;
  },
});
