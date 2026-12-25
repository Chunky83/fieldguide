import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Verdict } from "@/components/demo/Verdict";
import { useSandbox } from "@/components/sandbox/useSandbox";
import { Button } from "@/components/ui/button";
import { usePopupInSight } from "@/hooks/usePopupInSight";
import {
  COMMON_COUNT,
  countOf,
  EXPORT_DEFAULTS,
  EXPORT_OPTIONS,
  OPTION_COUNT,
  optionsInView,
  optionsOutOfView,
  stepCount,
  summarize,
  type DisclosureStyle,
  type ExportOption,
} from "@/lib/disclosure";
import { cn } from "cn";

const CARD = cn(
  "flex flex-col gap-1 rounded-xl border border-[var(--fg-border-strong)] bg-[var(--fg-surface)]",
  "p-4 shadow-sm",
);
const ITEM = cn(
  "flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded-md px-2 outline-none",
  "data-highlighted:bg-[var(--fg-hero)]",
);
const TRIGGER = cn(
  "group -mx-2 flex min-h-8 w-[calc(100%+1rem)] cursor-pointer items-center gap-1.5 rounded-md px-2",
  "text-left text-sm font-medium text-[var(--fg-text)] outline-none hover:bg-[var(--fg-fill)]",
  "focus-visible:ring-3 focus-visible:ring-ring/60",
);
const PANEL = cn(
  "-mx-1 h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out",
  "data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none",
);
const SELECT = cn(
  "flex h-8 w-40 shrink-0 cursor-pointer items-center justify-between gap-2 rounded-md border",
  "border-[var(--fg-edge)] bg-[var(--fg-surface)] px-2.5 text-sm text-[var(--fg-text)] outline-none",
  "hover:bg-[var(--fg-fill)] focus-visible:ring-3 focus-visible:ring-ring/60",
);
const LIST = cn(
  "w-40 rounded-lg border border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-1 text-sm",
  "text-[var(--fg-text)] shadow-lg",
);

export default function DisclosureDemo() {
  const settings = useSandbox("progressive-disclosure").values;
  const { first, style, summary } = settings;
  const [values, setValues] = useState(EXPORT_DEFAULTS);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [exported, setExported] = useState("");
  const [seen, setSeen] = useState(settings);
  // A preset must show what its name says, whatever was opened by hand before.
  if (seen !== settings) {
    setSeen(settings);
    setOpen(false);
    setExported("");
    if (seen.style !== style || seen.first !== first) setStep(0);
  }

  const steps = stepCount(first);
  const at = Math.min(step, steps - 1);
  const inView = optionsInView(style, first, { open, step: at });
  const outOfView = optionsOutOfView(style, first, { open, step: at });
  const upFront = optionsInView("Behind Advanced", first);
  const rest = EXPORT_OPTIONS.slice(first);

  function change(id: string, value: string) {
    setValues((all) => ({ ...all, [id]: value }));
    setExported("");
  }

  function goTo(next: number) {
    setStep(next);
    setExported("");
  }

  const rows = (options: readonly ExportOption[]) =>
    options.map((option) => (
      <Row key={option.id} option={option} value={values[option.id]} onChange={change} />
    ));
  const save = () => setExported(`Exported as ${values.format} at ${values.scale}`);
  const last = style !== "In steps" || at === steps - 1;

  return (
    <div className="flex flex-col gap-3">
      <div className="mx-auto flex w-full max-w-[26rem] flex-col gap-2">
        <div className="flex items-center justify-between gap-3 px-1">
          <p role="status" className="text-sm font-medium text-[var(--fg-text)] tabular-nums">
            Showing {inView.length} of {OPTION_COUNT} options
          </p>
          <span aria-hidden className="flex gap-1">
            {EXPORT_OPTIONS.map((option) => (
              <span
                key={option.id}
                className={cn(
                  "h-4 w-2 rounded-[3px] border",
                  inView.includes(option)
                    ? "border-[var(--fg-accent)] bg-[var(--fg-accent)]"
                    : "border-[var(--fg-control)]",
                )}
              />
            ))}
          </span>
        </div>

        <div
          role="group"
          aria-label="Export"
          className={CARD}
        >
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <p className="text-base font-semibold text-[var(--fg-text)]">Export</p>
            {style === "In steps" && (
              <p role="status" className="fg-note tabular-nums">
                Step {at + 1} of {steps}
              </p>
            )}
          </div>

          {style === "All visible" && (
            <>
              {rows(upFront)}
              <p className="fg-note mt-1 border-t border-[var(--fg-border-strong)] pt-1">Everything else</p>
              {rows(rest)}
            </>
          )}

          {style === "Behind Advanced" && (
            <>
              {rows(upFront)}
              <Collapsible
                open={open}
                onOpenChange={setOpen}
                className="mt-1 border-t border-[var(--fg-border-strong)] pt-1"
              >
                <CollapsibleTrigger className={TRIGGER}>
                  <ChevronRight
                    aria-hidden
                    className="size-4 transition-transform group-data-open:rotate-90 motion-reduce:transition-none"
                  />
                  Advanced
                  <span className="ml-auto font-normal text-[var(--fg-secondary)]">
                    {countOf(rest.length, "option")}
                  </span>
                </CollapsibleTrigger>
                {summary && !open && (
                  <p data-testid="disclosure-summary" className="fg-note mt-1 pl-[1.375rem]">
                    {summarize(outOfView, values)}
                  </p>
                )}
                <CollapsiblePanel className={PANEL}>
                  <div className="flex flex-col gap-1 p-1">{rows(rest)}</div>
                </CollapsiblePanel>
              </Collapsible>
            </>
          )}

          {style === "In steps" && (
            <>
              {/* Every step is as tall as a full one, so Next does not move under the pointer. */}
              <div className="flex flex-col gap-1" style={{ minHeight: `${first * 2.25 - 0.25}rem` }}>
                {rows(inView)}
              </div>
              {summary && (
                <p data-testid="disclosure-summary" className="fg-note mt-1 min-h-10">
                  {steps === 2 ? "On the other step" : "On other steps"}: {summarize(outOfView, values)}
                </p>
              )}
            </>
          )}

          <div className="mt-2 flex items-center justify-end gap-2">
            <p role="status" className="fg-note mr-auto">
              {exported}
            </p>
            {style === "In steps" && (
              <Button variant="outline" disabled={at === 0} onClick={() => goTo(at - 1)}>
                Back
              </Button>
            )}
            <Button onClick={last ? save : () => goTo(at + 1)}>{last ? "Export" : "Next"}</Button>
          </div>
        </div>
      </div>
      <Verdict ok={style !== "All visible" && first >= COMMON_COUNT}>
        {verdict(style, first, summary, open)}
      </Verdict>
    </div>
  );
}

function verdict(style: DisclosureStyle, first: number, summary: boolean, open: boolean) {
  if (style === "All visible") {
    const nothing = summary ? " Nothing is hidden, so there is nothing to summarize." : "";
    const others = OPTION_COUNT - COMMON_COUNT;
    return `A wall of options. Most people change only the top ${COMMON_COUNT}, yet face ${others} more.${nothing}`;
  }
  const told = summary ? "A line says how the others are set." : "Nothing says how the others are set.";
  const tooFew = first < COMMON_COUNT;
  if (style === "In steps") {
    const steps = stepCount(first);
    if (tooFew) {
      const each = first === 1 ? "One option at a time takes" : "Two options at a time take";
      return `Too many steps. ${each} ${steps} steps to reach Export. ${told}`;
    }
    const all = steps === 2 ? "both" : `all ${steps}`;
    return `Few choices at a time, though everyone walks ${all} steps to reach Export. ${told}`;
  }
  const missing = first === 1 ? "scale and the background" : "background";
  if (open) {
    return tooFew
      ? `Everything is in view now, but most people have to open Advanced just to change the ${missing}.`
      : "Everything is in view now, because you asked for it. Close Advanced to get the short form back.";
  }
  if (tooFew) {
    return `Too hidden. Most people also change the ${missing}, and now have to go looking. ${told}`;
  }
  return `What most people change is in view, and the rest is one click away. ${told}`;
}

interface RowProps {
  option: ExportOption;
  value: string;
  onChange: (id: string, value: string) => void;
}

function Row({ option: { id, label, choices }, value, onChange }: RowProps) {
  const { open, setOpen, button } = usePopupInSight();
  return (
    <div data-testid="disclosure-row" className="flex min-h-8 items-center justify-between gap-3">
      <Select
        value={value}
        onValueChange={(next) => next !== null && onChange(id, String(next))}
        open={open}
        onOpenChange={setOpen}
      >
        <SelectLabel className="text-sm text-[var(--fg-text)]">{label}</SelectLabel>
        <SelectTrigger ref={button} className={SELECT}>
          <SelectValue />
          <ChevronDown aria-hidden className="size-4 text-[var(--fg-secondary)]" />
        </SelectTrigger>
        <SelectContent className={LIST}>
          {choices.map(([choice]) => (
            <SelectItem
              key={choice}
              value={choice}
              className={ITEM}
            >
              {choice}
              <SelectItemIndicator>
                <Check aria-hidden className="size-4" />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
