import { Moon, Sun } from "lucide-react";
import { MotionConfig } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ErrorNotice } from "@/components/ErrorNotice";
import { SpecimenDetail } from "@/components/SpecimenDetail";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { listSpecimens } from "@/data/catalog";
import { useThemeMode } from "@/hooks/useThemeMode";
import { filterSpecimens } from "@/lib/search";
import { CATEGORY_LABELS, CATEGORY_ORDER, type TermCategory, type TermEntry } from "@/types/fieldguide";
import { cn } from "cn";

const SCROLL_KEYS = new Set([" ", "PageDown", "PageUp", "Home", "End", "ArrowDown", "ArrowUp"]);

function FieldGuideShell({ recovered }: { recovered: { current: boolean } }) {
  const specimens = useMemo(() => listSpecimens(), []);
  const { mode, toggle } = useThemeMode();
  const { id: requestedId } = useParams();
  const found = specimens.find((item) => item.id === requestedId);
  const selected = found ?? specimens[0];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<TermCategory | "all">("all");
  const detail = useRef<HTMLElement>(null);
  const followed = useRef(false);
  const shown = filterSpecimens(specimens, { query, category });
  const otherMode = mode === "dark" ? "light" : "dark";

  useEffect(() => {
    document.title = `${selected.name} · FieldGuide`;
    const node = detail.current;
    // A related link is gone once its page opens, and so is the button that drew a failed page
    // again. Either way the focus moves to the new page.
    if (followed.current || recovered.current) node?.focus({ preventScroll: true });
    followed.current = false;
    recovered.current = false;
    if (!node) return;
    node.scrollTop = 0;
    const { top } = node.getBoundingClientRect();
    if (top >= 0 && top < window.innerHeight / 2) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  }, [selected, recovered]);

  useEffect(() => {
    // A browser gives these keys to the window while nothing has the focus, but here the page
    // scrolls in a box of its own. That box takes the focus, and the browser scrolls it.
    function hand(event: KeyboardEvent) {
      const node = detail.current;
      if (!node || document.activeElement !== document.body || !SCROLL_KEYS.has(event.key)) return;
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      const scrolls = getComputedStyle(node).overflowY !== "visible" && node.scrollHeight > node.clientHeight;
      if (scrolls) node.focus({ preventScroll: true });
    }
    window.addEventListener("keydown", hand);
    return () => window.removeEventListener("keydown", hand);
  }, []);

  return (
    <div className="mx-auto flex min-h-svh max-w-[1280px] flex-col px-2 py-2 sm:px-4 sm:py-5 md:px-6 shell:h-dvh">
      <div className="flex flex-1 flex-col gap-4 rounded-2xl border border-[var(--fg-border)] bg-[var(--fg-surface)] p-3 sm:p-4 md:p-5 shell:min-h-0 shell:overflow-clip">
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-start gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-semibold tracking-tight text-[var(--fg-text)]">FieldGuide</h1>
              <p className="text-sm text-[var(--fg-secondary)]">
                an illustrated and interactive reference vibe
              </p>
              <p className="mt-1 font-mono text-[11px] text-[var(--fg-secondary)]" role="status">
                {shown.length} of {specimens.length} terms
              </p>
            </div>
            <Input
              value={query}
              onValueChange={setQuery}
              placeholder="Search terms, meanings, prompts"
              aria-label="Search specimens"
              className="order-last h-9 sm:order-none sm:w-[280px]"
            />
            <Button
              variant="outline"
              size="lg"
              onClick={toggle}
              aria-label={`Switch to ${otherMode} mode`}
            >
              {mode === "dark" ? <Sun aria-hidden /> : <Moon aria-hidden />}
              <span className="capitalize">{otherMode}</span>
            </Button>
          </div>
          <SegmentedControl
            aria-label="Category"
            value={category}
            onValueChange={(next) => next && setCategory(next as TermCategory | "all")}
            className="flex flex-wrap gap-x-4 gap-y-1 border-b border-[var(--fg-border)]"
          >
            <CategoryOption value="all" label="All" count={specimens.length} />
            {CATEGORY_ORDER.map((key) => (
              <CategoryOption
                key={key}
                value={key}
                label={CATEGORY_LABELS[key]}
                count={specimens.filter((item) => item.category === key).length}
              />
            ))}
          </SegmentedControl>
        </header>

        <div className="grid flex-1 gap-4 lg:grid-cols-[240px_minmax(0,1fr)] shell:min-h-0 shell:grid-rows-[minmax(0,1fr)]">
          <SpecimenMenu items={shown} selectedId={selected.id} />
          <div className="min-w-0 shell:@container shell:relative">
            {/* The page scrolls from the header's rule to the frame's edge. Its bar lies in the frame's margin. */}
            <main
              ref={detail}
              id="specimen-detail"
              tabIndex={-1}
              className="fg-scroll scroll-mt-4 outline-none shell:absolute shell:-top-4 shell:-right-5 shell:-bottom-5 shell:-left-1 shell:overflow-y-auto shell:pt-4 shell:pb-5 shell:pl-1"
            >
              {/* As wide as the column. The room to its right is the scroll bar's, and no padding may claim it. */}
              <div className="shell:w-[100cqw]">
                {!found && requestedId ? (
                  <p className="mb-3 rounded-lg border border-[var(--fg-border)] bg-[var(--fg-subtle)] px-3 py-2 text-sm">
                    No specimen named {requestedId}. Showing {selected.name}.
                  </p>
                ) : null}
                <SpecimenDetail
                  entry={selected}
                  onNavigate={() => {
                    followed.current = true;
                    setQuery("");
                    setCategory("all");
                  }}
                />
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}

function SpecimenMenu({ items, selectedId }: { items: TermEntry[]; selectedId: string }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    function reveal() {
      const box = list.current;
      const active = box?.querySelector<HTMLElement>("[aria-current]");
      if (!box || !active) return;
      const above = active.offsetTop - box.scrollTop;
      const before = active.offsetLeft - box.scrollLeft;
      if (above < 0 || above + active.offsetHeight > box.clientHeight) {
        box.scrollTop = active.offsetTop - (box.clientHeight - active.offsetHeight) / 2;
      }
      if (before < 0 || before + active.offsetWidth > box.clientWidth) {
        box.scrollLeft = active.offsetLeft - (box.clientWidth - active.offsetWidth) / 2;
      }
    }
    reveal();
    // The names get wider once the web font arrives.
    void document.fonts?.ready.then(reveal);
  }, [selectedId]);

  return (
    <nav
      aria-label="Specimen list"
      // The box takes its height from the list and stops at the frame's edge, so the two always match.
      className="flex min-w-0 flex-col self-start rounded-lg border border-dashed border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-2 lg:sticky lg:top-4 lg:max-h-[max(20rem,calc(100dvh-12rem))] shell:max-h-full"
    >
      <ul
        ref={list}
        className="fg-scroll relative flex min-h-0 gap-1 overflow-auto lg:flex-col"
      >
        {items.length === 0 ? (
          <li className="px-2 py-3 text-sm text-[var(--fg-secondary)]">
            Nothing matches. Clear the search or pick All.
          </li>
        ) : (
          items.map((item) => {
            const active = item.id === selectedId;
            return (
              <li key={item.id} className="shrink-0">
                <Link
                  to={`/t/${item.id}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex flex-col rounded-lg border px-2.5 py-2 transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset",
                    active
                      ? "border-[var(--fg-border-strong)] bg-[var(--fg-fill)]"
                      : "border-transparent hover:bg-[var(--fg-subtle)]",
                  )}
                >
                  <span
                    className={cn(
                      "max-w-52 truncate text-sm text-[var(--fg-text)] lg:max-w-none lg:whitespace-normal",
                      active && "font-medium",
                    )}
                  >
                    {item.name}
                  </span>
                  <span className="hidden text-xs text-[var(--fg-muted)] lg:block">
                    {CATEGORY_LABELS[item.category]}
                    {item.fromPost ? " · from the post" : ""}
                  </span>
                </Link>
              </li>
            );
          })
        )}
      </ul>
    </nav>
  );
}

function CategoryOption({ value, label, count }: { value: string; label: string; count: number }) {
  return (
    <SegmentedControlItem
      value={value}
      className="-mb-px min-h-8 cursor-pointer rounded-t-sm border-b-2 border-transparent px-0.5 pb-1 text-sm text-[var(--fg-secondary)] transition-colors outline-none hover:text-[var(--fg-text)] focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-[var(--fg-text)] data-checked:font-medium data-checked:text-[var(--fg-text)]"
    >
      {label} <span className="text-[var(--fg-muted)]">{count}</span>
    </SegmentedControlItem>
  );
}

interface PageFailureProps {
  error: Error;
  retry: () => void;
  recovered: { current: boolean };
}

function PageFailure({ error, retry, recovered }: PageFailureProps) {
  // A try that failed too recovered nothing, and the next page must not act as if it had.
  useEffect(() => {
    recovered.current = false;
  }, [recovered]);

  return (
    <ErrorNotice
      title="FieldGuide stopped working"
      detail="This page ran into an error and can’t be shown."
      error={error}
      onRetry={() => {
        recovered.current = true;
        retry();
      }}
      className="mx-auto min-h-svh max-w-prose"
    />
  );
}

export default function App() {
  const { pathname } = useLocation();
  const recovered = useRef(false);
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary
        resetKey={pathname}
        fallback={(failure) => <PageFailure {...failure} recovered={recovered} />}
      >
        <Routes>
          <Route path="/" element={<Navigate to="/t/wireframe" replace />} />
          <Route path="/t/:id" element={<FieldGuideShell recovered={recovered} />} />
          <Route path="*" element={<Navigate to="/t/wireframe" replace />} />
        </Routes>
      </ErrorBoundary>
    </MotionConfig>
  );
}
