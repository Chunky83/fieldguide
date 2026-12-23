import { useState } from "react";
import { ModeSwitch } from "@/components/demo/ModeSwitch";

export default function SkeuoDemo() {
  const [mode, setMode] = useState("Skeuomorphic");
  const [on, setOn] = useState(true);
  const [pressed, setPressed] = useState(false);
  const skeuo = mode === "Skeuomorphic";

  return (
    <div className="flex flex-col gap-3">
      <ModeSwitch label="Control finish" options={["Flat", "Skeuomorphic"]} value={mode} onChange={setMode} />
      <div
        className="flex flex-wrap items-center gap-6 rounded-xl p-5"
        style={{
          background: skeuo ? "linear-gradient(#3f3f46, #27272a)" : "var(--fg-surface)",
          border: "1px solid var(--fg-border)",
        }}
      >
        <button
          type="button"
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          onPointerLeave={() => setPressed(false)}
          className="rounded-[10px] px-6 py-2 text-sm"
          style={
            skeuo
              ? {
                  border: "1px solid #71717a",
                  background: pressed ? "linear-gradient(#a1a1aa,#f4f4f5)" : "linear-gradient(#f4f4f5,#a1a1aa)",
                  color: "#18181b",
                  boxShadow: pressed ? "inset 0 2px 4px rgba(0,0,0,0.35)" : "0 2px 4px rgba(0,0,0,0.35), inset 0 1px 0 #fff",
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
          onClick={() => setOn((value) => !value)}
          className="relative h-8 w-16 rounded-full"
          style={
            skeuo
              ? {
                  background: on ? "linear-gradient(#3b82f6,#2563eb)" : "linear-gradient(#52525b,#71717a)",
                  boxShadow: "inset 0 3px 6px rgba(0,0,0,0.45)",
                }
              : { background: on ? "var(--fg-accent)" : "var(--fg-fill-strong)" }
          }
        >
          <span
            className="absolute top-1 size-6 rounded-full bg-white"
            style={{ left: on ? 34 : 4, boxShadow: skeuo ? "0 2px 3px rgba(0,0,0,0.4)" : "none" }}
          />
        </button>
      </div>
    </div>
  );
}
