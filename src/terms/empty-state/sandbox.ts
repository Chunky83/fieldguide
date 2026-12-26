import { choice, sandbox, toggle } from "@/lib/params";
import { EMPTY_CAUSES, EMPTY_TONES, emptyPrompt, shuffleEmpty } from "./model";

export const settings = sandbox({
  params: {
    cause: choice("Why it is empty", EMPTY_CAUSES, "First use"),
    art: toggle("Illustration", true),
    explain: toggle("Explanation", true),
    action: toggle("Action button", true, { hint: "“All done” has no button: nothing is left to do." }),
    tone: choice("Voice", EMPTY_TONES, "Plain"),
  },
  presets: {
    Helpful: { cause: "First use", art: true, explain: true, action: true, tone: "Plain" },
    Bare: { art: false, explain: false, action: false, tone: "Plain" },
    "Empty search": { cause: "No results", art: true, explain: true, action: true, tone: "Plain" },
    "Caught up": { cause: "All done", art: true, explain: true, action: true, tone: "Friendly" },
  },
  shuffle: shuffleEmpty,
  prompt: (v) => emptyPrompt(v),
});
