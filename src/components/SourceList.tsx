import { ArrowUpRight } from "lucide-react";
import type { Source } from "@/types/fieldguide";

export function SourceList({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null;
  return (
    <section>
      <h3 className="fg-label mb-2">Sources</h3>
      <ul className="flex max-w-prose flex-col gap-3">
        {sources.map((source) => {
          const lastWord = source.title.lastIndexOf(" ") + 1;
          return (
            <li key={source.href}>
              {/* noreferrer keeps the address this app runs at from the site that opens. */}
              <a
                href={source.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm text-sm leading-6 text-[var(--fg-text)] underline decoration-[var(--fg-secondary)] decoration-1 underline-offset-4 transition-colors hover:text-[var(--fg-accent)] hover:decoration-[var(--fg-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {source.title.slice(0, lastWord)}
                {/* Chrome breaks a line before an icon even after a word joiner, so the last word holds on to it. */}
                <span className="whitespace-nowrap">
                  {source.title.slice(lastWord)}
                  <ArrowUpRight aria-hidden="true" className="ms-1 inline size-3.5 align-[-0.125em] print:hidden" />
                </span>
                <span className="sr-only">, opens in a new tab</span>
              </a>
              <p className="fg-note">
                {source.by}
                {source.year ? `, ${source.year}` : ""}. {source.note}
              </p>
              <p className="fg-note hidden break-all print:block">{source.href}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
