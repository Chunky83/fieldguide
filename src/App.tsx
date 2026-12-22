import { useMemo, useState } from "react";
import { Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { SpecimenDetail } from "@/components/SpecimenDetail";
import { Input } from "@/components/ui/input";
import { listSpecimens, specimenPlate } from "@/data/catalog";
import { useThemeMode } from "@/hooks/useThemeMode";
import { filterSpecimens } from "@/lib/search";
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

  function select(id: string) {
    setQuery("");
    setCategory("all");
    navigate(`/t/${id}`);
    window.requestAnimationFrame(() => {
      const detail = document.getElementById("specimen-detail");
      if (detail && typeof detail.scrollIntoView === "function") {
        detail.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  return (
    <div className="mx-auto flex min-h-svh max-w-[1280px] flex-col px-4 py-4 md:px-6">
      <header className="flex flex-col gap-3 border-b-2 border-[var(--fg-ink)] pb-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="fg-plate">Illustrated reference · 21 specimens</p>
            <h1 className="fg-display text-5xl tracking-tight">FIELDGUIDE</h1>
            <p className="mt-1 max-w-xl text-sm text-[var(--fg-muted)]">
              Name the look, see the math, prompt the build. The visual dictionary for UI, shaders, and 3D.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search terms, meanings, prompts"
              aria-label="Search specimens"
              className="w-[240px] rounded-sm"
            />
            <button
              type="button"
              onClick={toggle}
              className="border border-[var(--fg-rule-strong)] px-3 py-1.5 font-mono text-xs"
            >
              {mode === "paper" ? "Drafting table" : "Archival paper"}
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Category filters">
          <FilterPill
            active={category === "all"}
            label={`All (${specimens.length})`}
            onClick={() => setCategory("all")}
          />
          {CATEGORY_ORDER.map((key) => {
            const count = specimens.filter((item) => item.category === key).length;
            return (
              <FilterPill
                key={key}
                active={category === key}
                label={`${CATEGORY_LABELS[key]} (${count})`}
                onClick={() => setCategory(key)}
              />
            );
          })}
        </div>
      </header>

      <div className="grid flex-1 gap-5 py-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <nav aria-label="Specimen list" className="border border-[var(--fg-rule)] bg-[color-mix(in_srgb,var(--fg-sheet)_80%,transparent)]">
          <p className="fg-plate border-b border-[var(--fg-rule)] px-3 py-2">
            {shown.length} of {specimens.length}
          </p>
          <ul className="max-h-[42vh] overflow-auto lg:max-h-[70vh]">
            {shown.length === 0 ? (
              <li className="px-3 py-4 text-sm text-[var(--fg-muted)]">
                Nothing matches. Clear the search or pick All.
              </li>
            ) : (
              shown.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(`/t/${item.id}`);
                      window.requestAnimationFrame(() => {
                        const detail = document.getElementById("specimen-detail");
                        if (detail && typeof detail.scrollIntoView === "function") {
                          detail.scrollIntoView({ behavior: "smooth", block: "start" });
                        }
                      });
                    }}
                    className="flex w-full flex-col items-start gap-0.5 border-b border-[var(--fg-rule)] px-3 py-2 text-left"
                    style={{
                      background:
                        item.id === selected.id
                          ? "color-mix(in srgb, var(--fg-mark) 14%, transparent)"
                          : "transparent",
                    }}
                  >
                    <span className="fg-plate">{specimenPlate(item.id)}</span>
                    <span>{item.name}</span>
                    <span className="text-xs text-[var(--fg-faint)]">
                      {CATEGORY_LABELS[item.category]}
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </nav>
        <div id="specimen-detail">
          {!known && requestedId ? (
            <p className="mb-3 border border-[var(--fg-rule-strong)] px-3 py-2 text-sm">
              No specimen named {requestedId}. Showing {selected.name}.
            </p>
          ) : null}
          <SpecimenDetail entry={selected} onSelect={select} />
        </div>
      </div>
    </div>
  );
}

function FilterPill({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className="border px-2.5 py-1 font-mono text-[11px]"
      style={{
        borderColor: active ? "var(--fg-ink)" : "var(--fg-rule-strong)",
        background: active ? "var(--fg-ink)" : "transparent",
        color: active ? "var(--fg-paper)" : "var(--fg-ink)",
      }}
    >
      {label}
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
