import { useSandboxState } from "@/components/sandbox/SandboxProvider";
import { ColorPicker } from "@/components/ui/color-picker";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Chips, Segments } from "@/components/ui/segmented-control";
import { Slider, SliderBar, SliderValue } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { activePreset, formatValue, type Param, type StageParam } from "@/lib/params";

type PanelParam = Exclude<Param, StageParam>;

export function SandboxPanel() {
  const { definition } = useSandboxState();
  const controls = Object.entries(definition.params).filter(
    (entry): entry is [string, PanelParam] => entry[1].kind !== "stage",
  );
  const settings = controls.filter(([, param]) => !param.view);
  const viewing = controls.filter(([, param]) => param.view);

  return (
    <div className="flex flex-col gap-5">
      <Presets />
      {settings.map(([key, param]) => (
        <Control key={key} name={key} param={param} />
      ))}
      {viewing.length > 0 && (
        <div className="flex flex-col gap-4 border-t border-[var(--fg-border)] pt-4">
          <p className="text-xs leading-4 text-[var(--fg-muted)]">
            {viewing.length === 1 ? "This one changes" : "These change"} what you see here, not the
            prompt.
          </p>
          {viewing.map(([key, param]) => (
            <Control key={key} name={key} param={param} />
          ))}
        </div>
      )}
    </div>
  );
}

function Presets() {
  const { definition, values, set } = useSandboxState();
  const { presets } = definition;
  if (!presets) return null;
  return (
    <Field className="flex flex-col gap-2">
      <FieldLabel>Presets</FieldLabel>
      <Chips
        options={Object.keys(presets)}
        value={activePreset(definition, values)}
        onValueChange={(name) => name && set(presets[name])}
      />
    </Field>
  );
}

function Control({ name, param }: { name: string; param: PanelParam }) {
  const { values, set } = useSandboxState();
  const value = values[name];
  const change = (next: unknown) => set({ [name]: next });
  const attributes = { "data-param": name, "data-kind": param.kind, "data-view": param.view };
  const hint = param.hint ? <FieldDescription>{param.hint}</FieldDescription> : null;

  switch (param.kind) {
    case "range":
      return (
        <Field {...attributes} className="flex flex-col gap-0.5">
          <Slider
            value={value as number}
            onValueChange={change}
            min={param.min}
            max={param.max}
            step={param.step}
            format={(next) => formatValue(param, next)}
          >
            <div className="flex items-baseline justify-between gap-3">
              <FieldLabel>{param.label}</FieldLabel>
              <SliderValue className="font-mono text-xs text-[var(--fg-text)] tabular-nums" />
            </div>
            <SliderBar />
          </Slider>
          {hint}
        </Field>
      );
    case "choice":
      return (
        <Field {...attributes} className="flex flex-col gap-1.5">
          <FieldLabel>{param.label}</FieldLabel>
          <Segments options={param.options} value={value as string} onValueChange={change} />
          {hint}
        </Field>
      );
    case "toggle":
      return (
        <Field {...attributes} className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-0.5">
            <FieldLabel className="cursor-pointer">{param.label}</FieldLabel>
            {hint}
          </div>
          <Switch checked={value as boolean} onCheckedChange={change} />
        </Field>
      );
    case "color":
      return (
        <Field {...attributes} className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-3">
            <FieldLabel>{param.label}</FieldLabel>
            <ColorPicker label={param.label} value={value as string} onValueChange={change} />
          </div>
          {hint}
        </Field>
      );
    case "text":
      return (
        <Field {...attributes} className="flex flex-col gap-1.5">
          <FieldLabel>{param.label}</FieldLabel>
          <Input value={value as string} maxLength={param.maxLength} onValueChange={change} />
          {hint}
        </Field>
      );
  }
}
