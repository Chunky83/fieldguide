interface WebGLFallbackProps {
  title: string;
  detail: string;
}

export function WebGLFallback({ title, detail }: WebGLFallbackProps) {
  return (
    <div
      className="flex min-h-[280px] flex-col justify-center gap-2 border border-[var(--fg-rule-strong)] bg-[var(--fg-stage)] p-5"
      role="status"
    >
      <p className="fg-plate">WebGL unavailable</p>
      <h3 className="fg-display text-2xl">{title}</h3>
      <p className="max-w-prose text-sm text-[var(--fg-muted)]">{detail}</p>
    </div>
  );
}
