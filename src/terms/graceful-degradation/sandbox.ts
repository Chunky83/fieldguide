import { choice, live, sandbox, toggle } from "@/lib/params";
import { brokenParts } from "./model";

const list = new Intl.ListFormat("en-GB");

export const settings = sandbox({
  params: {
    plan: choice("When a part fails", ["Error page", "Leave a hole", "Step down"], "Step down"),
    booking: toggle("Booking is down", true),
    map: toggle("Map is down", true),
    photo: toggle("Photo is down", false),
    reviews: toggle("Reviews are down", false),
  },
  presets: {
    "All is well": { booking: false, map: false, photo: false, reviews: false },
    "One bad day": { plan: "Step down", booking: true, map: false, photo: false, reviews: true },
    "Everything is down": { plan: "Step down", booking: true, map: true, photo: true, reviews: true },
    "No plan": { plan: "Error page", booking: false, map: true, photo: false, reviews: false },
  },
  prompt: (v) => {
    const down = brokenParts(v).map(({ name }) => name);
    const now = down.length
      ? live`Right now ${`${list.format(down)} ${down.length > 1 || v.reviews ? "are" : "is"} down`}.`
      : live`Right now ${"every part works"}.`;
    if (v.plan === "Error page") {
      return live`Build this restaurant page ${"without graceful degradation"}: when any part fails, ${"replace the whole page with an error message"}. ${now}`;
    }
    if (v.plan === "Leave a hole") {
      return live`Build this restaurant page ${"without graceful degradation"}: load every part on its own, and ${"leave an empty box where one fails"}. ${now}`;
    }
    const simpler = [
      v.booking && "For the booking form, show the phone number and until when someone answers.",
      v.map && "For the map, show the address and a button that copies it.",
      v.photo && "For the photo, say in words what it shows.",
      v.reviews && "For the reviews, show the last score you saved, with its date.",
    ].filter((line): line is string => Boolean(line));
    const plan = simpler.length ? live`${simpler.join(" ")}` : live`${"Prepare one for each part before it is needed."}`;
    return live`Build this restaurant page with graceful degradation. Load every part on its own, so that one failure never takes the others down. When a part fails, ${"put something simpler in its place that does the same job"}, and say in a few words what is missing. ${now} ${plan} Never show old data as if it were new.`;
  },
});
