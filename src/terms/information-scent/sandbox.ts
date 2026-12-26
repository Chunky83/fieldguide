import { choice, live, sandbox, toggle } from "@/lib/params";
import { wayTo } from "./model";

export const settings = sandbox({
  params: {
    goal: choice("What you came for", ["Send shoes back", "Find a late parcel", "Clean muddy shoes"], "Send shoes back"),
    naming: choice("Link names", ["Vague", "Clever", "Clear"], "Clear"),
    lines: toggle("A line under each link", true),
    marks: toggle("Mark the words that help", false, { view: true }),
  },
  presets: {
    "Strong scent": { naming: "Clear", lines: true },
    "Names only": { naming: "Clear", lines: false },
    "Office words": { naming: "Vague", lines: false },
    "Too funny": { naming: "Clever", lines: false },
  },
  prompt: (v) => {
    const { section, example } = wayTo(v.goal);
    const { Clear, Vague, Clever } = section.names;
    const line = v.lines
      ? live`${`Put one line under each link that names what is behind it, like “${section.line}”`}`
      : live`${"Show the names alone, with no line under them."}`;
    const test = live`Then test it: ${example} must see where to click ${"at a glance"}.`;
    if (v.naming === "Vague") {
      return live`Give the links of this help center ${v.lines ? "names with no information scent" : "no information scent"}: use ${`broad names that would fit anything, like “${Vague}” for ${Clear.toLowerCase()}`}. ${line} Expect ${example} to ${v.lines ? "read every line" : "guess, open a page and go back"}.`;
    }
    if (v.naming === "Clever") {
      return live`Give the links of this help center ${v.lines ? "names with a weak information scent" : "a weak information scent"}: use ${`playful names that make sense only afterwards, like “${Clever}” for ${Clear.toLowerCase()}`}. ${line} Expect ${example} to ${v.lines ? "read every line" : "guess, open a page and go back"}.`;
    }
    return live`Give the links of this help center a strong information scent. Name each one ${`after what people find behind it, in the words they would use, like “${Clear}” and not “${Vague}”`}. Put the word that matters first, and repeat it in the heading of the page behind the link. ${line} ${test}`;
  },
});
