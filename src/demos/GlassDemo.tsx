import { useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";

export default function GlassDemo() {
  const [blur, setBlur] = useState(16);
  const [opacity, setOpacity] = useState(18);

  return (
    <div className="flex flex-col gap-3">
      <ParamSlider label="Backdrop blur" value={blur} min={0} max={28} step={1} unit="px" onChange={setBlur} />
      <ParamSlider label="Fill opacity" value={opacity} min={4} max={60} step={1} unit="%" onChange={setOpacity} />
      <div className="relative h-[200px] overflow-hidden border border-[var(--fg-rule)]">
        <div className="absolute left-6 top-5 size-24 rounded-full bg-[#c45c26]" />
        <div className="absolute left-28 top-16 size-28 rounded-full bg-[#2f6f8f]" />
        <div className="absolute right-8 top-4 size-20 rounded-full bg-[#c6a23a]" />
        <div
          className="absolute inset-x-[12%] top-12 flex h-24 items-center justify-center border text-sm"
          style={{
            backdropFilter: `blur(${blur}px)`,
            background: `color-mix(in srgb, white ${opacity}%, transparent)`,
            borderColor: "rgba(255,255,255,0.45)",
            color: "var(--fg-ink)",
          }}
        >
          Frosted specimen plate
        </div>
      </div>
    </div>
  );
}
