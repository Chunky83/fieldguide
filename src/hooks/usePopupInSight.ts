import { useEffect, useRef, useState } from "react";
import { ownScroller } from "@/lib/pageScroll";

// A popup follows its button, also out of the box that scrolls the page and over the header.
// So it closes once the button is out of sight. ui-sdk does that only for a button that is gone.
export function usePopupInSight() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const node = button.current;
    if (!open || !node) return;
    let seen = false;
    const observer = new IntersectionObserver((entries) => {
      const inSight = entries[entries.length - 1].isIntersecting;
      if (inSight) seen = true;
      // Where the whole window scrolls, the header goes with it, and a popup has nothing to cover.
      else if (!ownScroller(node)) return;
      else if (seen) setOpen(false);
      // Opened by a key while its button was out of sight.
      else node.scrollIntoView({ block: "nearest" });
    });
    observer.observe(node);
    // A window that changes its size may give the page its own box, or take it away. Look again.
    const again = () => {
      observer.unobserve(node);
      observer.observe(node);
    };
    window.addEventListener("resize", again);
    return () => {
      window.removeEventListener("resize", again);
      observer.disconnect();
    };
  }, [open]);

  return { open, setOpen, button };
}
