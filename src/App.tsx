import { useMemo, useState } from "react";
import { Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { SpecimenDetail } from "@/components/SpecimenDetail";
import { Input } from "@/components/ui/input";
import { listSpecimens } from "@/data/catalog";
import { useThemeMode } from "@/hooks/useThemeMode";
import { filterSpecimens } from "@/lib/search";
import { cn } from "cn";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  type TermCategory,
} from "@/types/fieldguide";

function FieldGuideShell() {
  const specimens = useMemo(() => listSpecimens(), []);
  const { mode, toggle } = useThemeMode();
  const navigate = useNavigate();
  const params = useParams();
  const requestedId = params.id;
  const known = Boolean(requestedId && specimens.some((item) => item.id === requestedId));
  const selectedId = known && requestedId ? requestedId : specimens[0].id;
  const selected = specimens.find((item) => item.id === selectedId) ?? specimens[0];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<TermCategory | "all">("all");

  const shown = filterSpecimens(specimens, { query, category });

  function scrollToDetail() {
    window.requestAnimationFrame(() => {
      const detail = document.getElementById("specimen-detail");
      if (detail && typeof detail.scrollIntoView === "function") {
        detail.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  function select(id: string) {
    setQuery("");
    setCategory("all");
    navigate(`/t/${id}`);
    scrollToDetail();
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-[1180px] flex-col px-4 py-5 md:px-6">
      <div className="flex flex-1 flex-col gap-4 rounded-2xl border border-[var(--fg-border)] bg-[var(--fg-surface)] p-4 md:p-5">
        <header className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-lg font-semibold tracking-tight text-[var(--fg-text)]">FieldGuide</h1>
                <p className="text-sm text-[var(--fg-secondary)]">
                  an illustrated and interactive reference vibe
                </p>
                <p className="mt-1 font-mono text-[11px] text-[var(--fg-secondary)]">
                  {shown.length} of {specimens.length} terms
                </p>
              </div>
              <button
                type="button"
                onClick={toggle}
                className="h-9 shrink-0 rounded-lg border border-[var(--fg-border)] bg-[var(--fg-subtle)] px-3 text-sm text-[var(--fg-text)] hover:bg-[var(--fg-fill)] sm:hidden"
              >
                {mode === "dark" ? "Light" : "Dark"}
              </button>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto sm:max-w-[420px] sm:flex-1 sm:justify-end">
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search terms, meanings, prompts"
                aria-label="Search specimens"
                className="h-9 min-w-0 flex-1 rounded-lg sm:max-w-[280px]"
              />
              <button
                type="button"
                onClick={toggle}
                className="hidden h-9 shrink-0 rounded-lg border border-[var(--fg-border)] bg-[var(--fg-subtle)] px-3 text-sm text-[var(--fg-text)] hover:bg-[var(--fg-fill)] sm:inline-flex sm:items-center"
              >
                {mode === "dark" ? "Light" : "Dark"}
              </button>
            </div>
          </div>
          <div
            className="flex flex-wrap gap-x-4 gap-y-1 border-b border-[var(--fg-border)]"
            role="tablist"
            aria-label="Category filters"
          >
            <FilterTab
              active={category === "all"}
              label="All"
              count={specimens.length}
              onClick={() => setCategory("all")}
            />
            {CATEGORY_ORDER.map((key) => {
              const count = specimens.filter((item) => item.category === key).length;
              return (
                <FilterTab
                  key={key}
                  active={category === key}
                  label={CATEGORY_LABELS[key]}
                  count={count}
                  onClick={() => setCategory(key)}
                />
              );
            })}
          </div>
        </header>

        <div className="grid flex-1 gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav
            aria-label="Specimen list"
            className="rounded-lg border border-dashed border-[var(--fg-border-strong)] bg-[var(--fg-surface)] p-2"
          >
            <ul className="fg-scroll flex max-h-[42vh] flex-col gap-1 overflow-auto lg:max-h-[640px]">
              {shown.length === 0 ? (
                <li className="px-2 py-3 text-sm text-[var(--fg-secondary)]">
                  Nothing matches. Clear the search or pick All.
                </li>
              ) : (
                shown.map((item) => {
                  const active = item.id === selected.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          navigate(`/t/${item.id}`);
                          scrollToDetail();
                        }}
                        className={cn(
                          "flex w-full flex-col items-start rounded-lg px-2.5 py-2 text-left transition-colors",
                          active
                            ? "border border-[var(--fg-border-strong)] bg-[var(--fg-fill)]"
                            : "border border-transparent hover:bg-[var(--fg-subtle)]",
                        )}
                      >
                        <span className="text-sm text-[var(--fg-text)]">{item.name}</span>
                        <span className="text-xs text-[var(--fg-muted)]">
                          {CATEGORY_LABELS[item.category]}
                          {item.fromPost ? " · from the post" : ""}
                        </span>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </nav>
          <div id="specimen-detail">
            {!known && requestedId ? (
              <p className="mb-3 rounded-lg border border-[var(--fg-border)] bg-[var(--fg-subtle)] px-3 py-2 text-sm">
                No specimen named {requestedId}. Showing {selected.name}.
              </p>
            ) : null}
            <SpecimenDetail entry={selected} onSelect={select} />
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterTab({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "-mb-px border-b-2 px-0.5 pb-2 text-sm transition-colors",
        active
          ? "border-[var(--fg-text)] font-medium text-[var(--fg-text)]"
          : "border-transparent text-[var(--fg-secondary)] hover:text-[var(--fg-text)]",
      )}
    >
      {label}
      <span className="ml-1 text-[var(--fg-muted)]">{count}</span>
    </button>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/t/wireframe" replace />} />
      <Route path="/t/:id" element={<FieldGuideShell />} />
      <Route path="*" element={<Navigate to="/t/wireframe" replace />} />
    </Routes>
  );
}
