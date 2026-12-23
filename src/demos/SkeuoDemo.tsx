import { useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

export default function SkeuoDemo() {
  const [mode, setMode] = useState("Skeuomorphic");
  const [on, setOn] = useState(true);
  const [pressed, setPressed] = useState(false);
  const [hover, setHover] = useState(false);
  const skeuo = mode === "Skeuomorphic";

  return (
    <div className="flex flex-col gap-3" data-testid="skeuo-demo">
      <ModeSwitch label="Control finish" options={["Flat", "Skeuomorphic"]} value={mode} onChange={setMode} />
      <div
        className="flex flex-wrap items-center gap-6 rounded-xl p-5"
        style={{
          background: skeuo ? "linear-gradient(#e5e7eb, #d1d5db)" : "var(--fg-surface)",
          border: "1px solid var(--fg-border)",
        }}
      >
        <button
          type="button"
          data-testid="skeuo-play"
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => {
            setHover(false);
            setPressed(false);
          }}
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          className="rounded-[10px] px-6 py-2 text-sm"
          style={
            skeuo
              ? {
                  border: "1px solid #9ca3af",
                  background: pressed
                    ? "linear-gradient(#d1d5db,#f9fafb)"
                    : "linear-gradient(#ffffff,#d1d5db)",
                  color: "#111827",
                  transform: pressed ? "translateY(1px)" : hover ? "translateY(-1px)" : "none",
                  boxShadow: pressed
                    ? "inset 0 2px 4px rgba(17,24,39,0.28)"
                    : "0 2px 4px rgba(17,24,39,0.18), inset 0 1px 0 #fff",
                }
              : {
                  background: "var(--fg-accent)",
                  color: "#fff",
                }
          }
        >
          Play
        </button>
        <button
          type="button"
          aria-pressed={on}
          data-testid="skeuo-switch"
          onClick={() => setOn((value) => !value)}
          className="relative h-8 w-16 rounded-full"
          style={
            skeuo
              ? {
                  background: on ? "linear-gradient(#60a5fa,#2563eb)" : "linear-gradient(#9ca3af,#d1d5db)",
                  boxShadow: "inset 0 3px 6px rgba(17,24,39,0.28)",
                }
              : { background: on ? "var(--fg-accent)" : "var(--fg-fill-strong)" }
          }
        >
          <span
            className="absolute top-1 size-6 rounded-full bg-white transition-[left]"
            style={{ left: on ? 34 : 4, boxShadow: skeuo ? "0 2px 3px rgba(17,24,39,0.28)" : "none" }}
          />
        </button>
      </div>
      <p className="text-sm text-[var(--fg-secondary)]">
        {skeuo
          ? pressed
            ? "Skeuomorphic press: the bevel inverts and the control sinks, like a physical button."
            : "Skeuomorphism imitates a real control with bevel, highlight and shadow. Press Play to feel the travel."
          : "Flat finish keeps the same affordance with no physical metaphor."}
      </p>
    </div>
  );
}
