import { choice, live, sandbox, stage, toggle } from "@/lib/params";
import { leadBlock } from "./model";

export const settings = sandbox({
  params: {
    screen: choice("Screen", ["Dashboard", "Product", "Sign-up"], "Dashboard"),
    fidelity: choice("Fidelity", ["Lo-fi", "Mid-fi", "Hi-fi"], "Mid-fi", {
      hint: "How finished it looks. The layout never moves.",
    }),
    notes: toggle("Numbered notes", true, { hint: "Marks what matters, in reading order." }),
    lead: stage("Main thing on the screen", "action", "title"),
  },
  presets: {
    "First sketch": { fidelity: "Lo-fi", notes: false },
    "Ready to discuss": { fidelity: "Mid-fi", notes: true },
    "Final mockup": { fidelity: "Hi-fi", notes: false },
  },
  prompt: (v) => {
    const kind = {
      "Lo-fi": live`a ${"low-fidelity wireframe"} of the ${v.screen.toLowerCase()} screen: ${"plain boxes and lines, no real text, no color"}`,
      "Mid-fi": live`a ${"mid-fidelity wireframe"} of the ${v.screen.toLowerCase()} screen: ${"grayscale, real labels, no color"}`,
      "Hi-fi": live`a ${"high-fidelity mockup"} of the ${v.screen.toLowerCase()} screen: ${"final color, type, spacing and real content"}`,
    }[v.fidelity];
    const lead = leadBlock(v.screen, v.lead).name;
    return v.notes
      ? live`Create ${kind}, ${"with numbered annotations"} in reading order. Make the ${lead} the main thing on the screen.`
      : live`Create ${kind}, ${"without annotations"}. Make the ${lead} the main thing on the screen.`;
  },
});
