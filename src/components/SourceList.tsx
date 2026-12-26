import { ArrowUpRight } from "lucide-react";
import type { Source } from "@/types/fieldguide";

const TAIL = 12;

export function SourceList({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null;
  return (
    <section>
      <h3 className="fg-label mb-2">Sources</h3>
      <ul className="flex max-w-prose flex-col gap-3">
        {sources.map(({ title, by, year, href, note }) => {
          // The arrow stays with the last word, or with the end of a word too long to keep whole.
          const tail = Math.max(title.lastIndexOf(" ") + 1, title.length - TAIL);
          return (
            <li key={href} className="break-inside-avoid wrap-anywhere">
              {/* noreferrer keeps the address this app runs at from the site that opens. With rounder
                  corners, a browser on a Mac was seen to draw the edge of the focus ring a shade off, on and off. */}
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[4px] text-sm leading-6 text-[var(--fg-text)] underline decoration-[var(--fg-secondary)] decoration-1 underline-offset-4 transition-colors hover:text-[var(--fg-accent)] hover:decoration-[var(--fg-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {title.slice(0, tail)}
                {/* Chrome breaks a line before an icon even after a word joiner, so the last word holds on to it. */}
                <span className="whitespace-nowrap">
                  {title.slice(tail)}
                  <ArrowUpRight aria-hidden="true" className="ms-1 inline size-3.5 align-[-0.125em] print:hidden" />
                </span>
                <span className="sr-only select-none">, opens in a new tab</span>
              </a>
              <p className="fg-note">
                {by}
                {year ? `, ${year}` : ""}. {note}
              </p>
              <p className="fg-note hidden break-all print:block">{href}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
