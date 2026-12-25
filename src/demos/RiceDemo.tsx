import { useEffect, useRef, useState, type FormEvent } from "react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { formatRatio, readableOn } from "@/lib/color";
import { GIT_STATUS, runCommand, weakestColor, type TerminalLine } from "@/lib/terminal";

interface Entry {
  input: string;
  lines: TerminalLine[];
}

const BORDER = {
  Square: { borderWidth: 1, borderStyle: "solid", borderRadius: 0 },
  Rounded: { borderWidth: 1, borderStyle: "solid", borderRadius: 10 },
  Double: { borderWidth: 4, borderStyle: "double", borderRadius: 0 },
} as const;

export default function RiceDemo() {
  const { values, set, definition } = useSandbox("rice-the-design");
  const { bg, fg, accent, ok, warn, border, symbol, status } = values;
  const [log, setLog] = useState<Entry[]>([{ input: "git status", lines: GIT_STATUS }]);
  const [input, setInput] = useState("");
  const screen = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const weakest = weakestColor(values);
  const tones = { accent, ok, warn };
  const frame = { ...BORDER[border], borderColor: accent };
  const mark = <span style={{ color: accent }}>{symbol || "$"}</span>;

  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [log]);

  function run(event: FormEvent) {
    event.preventDefault();
    const reply = runCommand(input, definition.presets ?? {});
    if (reply.set) set(reply.set);
    setLog((past) => (reply.clear ? [] : [...past, { input, lines: reply.lines }].slice(-30)));
    setInput("");
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        data-testid="rice-terminal"
        className="flex h-[17.5rem] cursor-text flex-col rounded-xl border border-[var(--fg-border-strong)] p-3.5 font-mono text-[13px] leading-[1.55] transition-colors duration-300 has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50 sm:p-4"
        style={{ background: bg, color: fg }}
        onClick={() => field.current?.focus()}
      >
        <div className="relative mt-2 mb-3 px-3.5 pt-3 pb-2" style={frame}>
          <span className="absolute -top-2.5 left-3 px-1.5" style={{ background: bg, color: accent }}>
            fieldguide
          </span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <span>border {border.toLowerCase()}</span>
            <span className="flex items-center gap-1.5">
              palette
              {[fg, accent, ok, warn].map((swatch, i) => (
                <span key={i} className="inline-block h-3 w-5" style={{ background: swatch }} />
              ))}
            </span>
          </div>
        </div>
        <div ref={screen} className="fg-scroll min-h-0 flex-1 overflow-y-auto">
          <div role="log" aria-label="Terminal output">
            {log.map((entry, i) => (
              <div key={i}>
                <p>
                  {mark} {entry.input}
                </p>
                {entry.lines.map((line) => (
                  <p
                    key={line.text}
                    className="[overflow-wrap:anywhere] whitespace-pre-wrap"
                    style={{ color: line.tone && tones[line.tone] }}
                  >
                    {line.text}
                  </p>
                ))}
              </div>
            ))}
          </div>
          <form onSubmit={run} className="flex gap-[1ch]">
            {mark}
            <input
              ref={field}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              aria-label="Terminal command"
              placeholder="type help and press Enter"
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-current placeholder:opacity-70"
              style={{ caretColor: accent }}
            />
          </form>
        </div>
        {status && (
          <div className="mt-3 flex text-xs" aria-hidden>
            {[
              ["main", accent],
              ["3 changed", warn],
              ["tests pass", ok],
            ].map(([label, color]) => (
              <span key={label} className="px-2.5 py-0.5" style={{ background: color, color: readableOn(color) }}>
                {label}
              </span>
            ))}
          </div>
        )}
      </div>
      <Verdict ok={weakest.ratio >= 4.5}>
        {weakest.ratio >= 4.5
          ? `Every color is easy to read: the weakest, ${weakest.name}, has a contrast of ${formatRatio(weakest.ratio)} to 1, and text needs 4.5. Type a command, such as “theme amber”, and the look and the prompt change with it.`
          : `The ${weakest.name} color has a contrast of only ${formatRatio(weakest.ratio)} to 1 with the background, and text needs 4.5. However personal the look, people still have to read it.`}
      </Verdict>
    </div>
  );
}
