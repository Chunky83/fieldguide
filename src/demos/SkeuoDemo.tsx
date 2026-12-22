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
        className="flex flex-wrap items-center gap-6 p-5"
        style={{
          background: skeuo ? "linear-gradient(#d6d2c8, #bdb8ad)" : "var(--fg-sheet)",
          border: "1px solid var(--fg-rule)",
        }}
      >
        <button
          type="button"
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          onPointerLeave={() => setPressed(false)}
          className="px-6 py-2 text-sm"
          style={
            skeuo
              ? {
                  borderRadius: 10,
                  border: "1px solid #6d6d6d",
                  background: pressed ? "linear-gradient(#bdbdbd,#f4f4f4)" : "linear-gradient(#f4f4f4,#bdbdbd)",
                  color: "#222",
                  boxShadow: pressed ? "inset 0 2px 4px rgba(0,0,0,0.35)" : "0 2px 4px rgba(0,0,0,0.35), inset 0 1px 0 #fff",
                }
              : {
                  background: "var(--fg-ink)",
                  color: "var(--fg-paper)",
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
                  background: on ? "linear-gradient(#3b7be0,#2a5fb8)" : "linear-gradient(#8d8d8d,#b4b4b4)",
                  boxShadow: "inset 0 3px 6px rgba(0,0,0,0.45)",
                }
              : { background: on ? "var(--fg-mark)" : "var(--fg-rule-strong)" }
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
