import { Check, Copy, TriangleAlert } from "lucide-react";
import { useEffect, useState, type ComponentProps, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";

interface CopyButtonProps extends Omit<ComponentProps<typeof Button>, "children" | "onClick"> {
  label: string;
  text: string;
}

// For a page the browser gives no clipboard: one served over plain http, or one shown in a frame.
// The field sits beside the button, so a popover that holds the button keeps the focus inside.
function copyBySelection(text: string, button: HTMLElement) {
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.setAttribute("aria-hidden", "true");
  field.className = "pointer-events-none fixed top-0 left-0 text-base opacity-0";
  const focused = document.activeElement;
  button.after(field);
  field.focus({ preventScroll: true });
  field.select();
  // On an iPhone select() selects nothing in a field, and a range set by hand does.
  field.setSelectionRange(0, text.length);
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  }
}

export function CopyButton({ label, text, ...props }: CopyButtonProps) {
  const states = {
    idle: { icon: Copy, says: label },
    copied: { icon: Check, says: "Copied" },
    failed: { icon: TriangleAlert, says: "Copy failed" },
  };
  const [status, setStatus] = useState<keyof typeof states>("idle");
  const { icon: Icon, says } = states[status];

  useEffect(() => {
    if (status === "idle") return;
    const timer = window.setTimeout(() => setStatus("idle"), 1800);
    return () => window.clearTimeout(timer);
  }, [status]);

  function copy({ currentTarget: button }: MouseEvent<HTMLElement>) {
    const old = () => setStatus(copyBySelection(text, button) ? "copied" : "failed");
    // Without a clipboard the old way has to run now, while the click still counts as the user's.
    if (!navigator.clipboard) return old();
    navigator.clipboard.writeText(text).then(() => setStatus("copied"), old);
  }

  return (
    <Button size="sm" onClick={copy} {...props}>
      <Icon aria-hidden />
      {says}
    </Button>
  );
}
