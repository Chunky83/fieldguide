interface WebGLFallbackProps {
  title: string;
  detail: string;
}

export function WebGLFallback({ title, detail }: WebGLFallbackProps) {
  return (
    <div
      className="flex min-h-[280px] flex-col justify-center gap-2 rounded-xl border border-[var(--fg-border)] bg-[var(--fg-fill)] p-5"
      role="status"
    >
      <p className="fg-label">WebGL unavailable</p>
      <h3 className="text-xl font-semibold text-[var(--fg-text)]">{title}</h3>
      <p className="max-w-prose text-sm text-[var(--fg-secondary)]">{detail}</p>
    </div>
  );
}
