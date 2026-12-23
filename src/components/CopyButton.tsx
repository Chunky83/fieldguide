import { Check, Copy, TriangleAlert } from "lucide-react";
import { useEffect, useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";

interface CopyButtonProps extends Omit<ComponentProps<typeof Button>, "children" | "onClick"> {
  label: string;
  text: string;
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

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <Button size="sm" onClick={copy} {...props}>
      <Icon aria-hidden />
      {says}
    </Button>
  );
}
