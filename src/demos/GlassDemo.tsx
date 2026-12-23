import { useState } from "react";
import { ParamSlider } from "@/components/demo/ParamSlider";

export default function GlassDemo() {
  const [blur, setBlur] = useState(16);
  const [opacity, setOpacity] = useState(18);

  return (
    <div className="flex flex-col gap-3">
      <ParamSlider label="Backdrop blur" value={blur} min={0} max={28} step={1} unit="px" onChange={setBlur} />
      <ParamSlider label="Fill opacity" value={opacity} min={4} max={60} step={1} unit="%" onChange={setOpacity} />
      <div className="relative h-[200px] overflow-hidden rounded-xl bg-[#0b0c0f]">
        <div className="absolute left-6 top-5 size-24 rounded-full bg-[#6366f1]" />
        <div className="absolute left-28 top-16 size-28 rounded-full bg-[#3b82f6]" />
        <div className="absolute right-8 top-4 size-20 rounded-full bg-[#fbbf24]" />
        <div
          className="absolute inset-x-[12%] top-12 flex h-24 items-center justify-center rounded-2xl border text-sm text-white"
          style={{
            backdropFilter: `blur(${blur}px)`,
            background: `rgba(255,255,255,${opacity / 100})`,
            borderColor: "rgba(255,255,255,0.45)",
          }}
        >
          Frosted panel
        </div>
      </div>
    </div>
  );
}
