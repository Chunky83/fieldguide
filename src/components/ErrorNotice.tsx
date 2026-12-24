import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { StatusIcon } from "@/components/demo/Verdict";
import { Button } from "@/components/ui/button";
import { reloadPage } from "@/lib/reloadPage";
import { cn } from "cn";

interface ErrorNoticeProps {
  title: string;
  detail: string;
  error: Error;
  onRetry: () => void;
  // What holds the message and whatever replaces it. The focus waits there, one Tab before the button.
  home?: RefObject<HTMLElement | null>;
  className?: string;
}

export function ErrorNotice({ title, detail, error, onRetry, home, className }: ErrorNoticeProps) {
  const again = useRef<HTMLButtonElement>(null);
  // Asked before the message is in the page. What failed is still there, with the focus it had.
  const [held] = useState(() => Boolean(home?.current?.contains(document.activeElement)));

  useLayoutEffect(() => {
    const button = again.current;
    const holder = home?.current;
    if (!button || !holder || !held) return;
    const settle = () => {
      const focused = document.activeElement;
      // Only a focus from in here is taken. Anywhere else, somebody is using the keyboard.
      if (focused !== holder && focused !== document.body) return;
      const { top, bottom } = button.getBoundingClientRect();
      if (top >= 0 && bottom <= window.innerHeight) {
        button.focus({ preventScroll: true });
        if (button.matches(":focus-visible")) return;
      }
      // A button holds the focus only where that shows: whole in the window, and with the ring that a
      // browser leaves off after a mouse click. Elsewhere Space would press it instead of scrolling.
      holder.focus({ preventScroll: true });
    };
    settle();
    // A window in the background shows a ring on nothing, so there the question waits for it to be back.
    if (document.hasFocus()) return;
    window.addEventListener("focus", settle, { once: true });
    return () => window.removeEventListener("focus", settle);
  }, [home, held]);

  function retry() {
    // The button goes away with the message, so its focus waits in what holds them both.
    if (document.activeElement === again.current) home?.current?.focus({ preventScroll: true });
    onRetry();
  }

  return (
    <div role="alert" className={cn("flex flex-col items-start justify-center gap-3 p-6", className)}>
      <div className="flex flex-col gap-1.5">
        <p className="flex items-center gap-2 text-lg font-semibold text-[var(--fg-text)]">
          <StatusIcon ok={false} />
          {title}
        </p>
        <p className="max-w-prose text-sm leading-6 text-[var(--fg-secondary)]">{detail}</p>
      </div>
      <p className="max-w-full font-mono text-xs leading-5 break-words text-[var(--fg-secondary)]">
        {error.message}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button ref={again} variant="outline" size="sm" onClick={retry}>
          Try again
        </Button>
        <Button variant="outline" size="sm" onClick={reloadPage}>
          Reload the page
        </Button>
      </div>
    </div>
  );
}
