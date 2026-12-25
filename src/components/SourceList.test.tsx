import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { SourceList } from "@/components/SourceList";
import type { Source } from "@/types/fieldguide";

const paper: Source = {
  title: "Light on a curved surface",
  by: "Ada Example and Ben Sample",
  year: 1975,
  href: "https://papers.example/light",
  note: "Where the formula comes from.",
};
const manual: Source = {
  title: "The manual",
  by: "The Example Group",
  href: "https://docs.example/manual#light",
  note: "A shorter explanation, with pictures.",
};

it("links each source by its title, and says that it opens in a new tab", () => {
  render(<SourceList sources={[paper, manual]} />);
  expect(screen.getByRole("heading", { name: "Sources" })).toBeInTheDocument();
  const links = screen.getAllByRole("link");
  expect(links.map((link) => link.getAttribute("href"))).toEqual([paper.href, manual.href]);
  expect(links[0]).toHaveAccessibleName(/^Light on a curved surface\W+opens in a new tab$/);
  expect(links[1]).toHaveAccessibleName(/^The manual\W+opens in a new tab$/);
});

it("ties the arrow to the last word of the title, so that it never starts a line", () => {
  render(<SourceList sources={[paper, manual]} />);
  const held = screen.getAllByRole("link").map((link) => link.querySelector("svg")?.parentElement);
  expect(held.map((word) => word?.textContent)).toEqual(["surface", "manual"]);
  for (const word of held) expect(word).toHaveClass("whitespace-nowrap");
});

it("ties the arrow to the end of a last word too long to keep whole", () => {
  render(<SourceList sources={[{ ...manual, title: "Donaudampfschifffahrtsgesellschaft" }]} />);
  const link = screen.getByRole("link");
  expect(link.querySelector("svg")?.parentElement).toHaveTextContent(/^gesellschaft$/);
  expect(link).toHaveAccessibleName(/^Donaudampfschifffahrtsgesellschaft\W+opens in a new tab$/);
});

it("lets a long word wrap, and keeps an entry on one sheet of paper", () => {
  render(<SourceList sources={[paper]} />);
  expect(screen.getByRole("listitem")).toHaveClass("wrap-anywhere", "break-inside-avoid");
});

it("keeps the words for a screen reader out of what a reader copies", () => {
  render(<SourceList sources={[paper]} />);
  expect(screen.getByText(", opens in a new tab")).toHaveClass("sr-only", "select-none");
});

it("opens a source apart from the app, and keeps from its site where the reader came from", () => {
  render(<SourceList sources={[paper, manual]} />);
  for (const link of screen.getAllByRole<HTMLAnchorElement>("link")) {
    expect(link.target).toBe("_blank");
    expect([...link.relList].sort()).toEqual(["noopener", "noreferrer"]);
  }
});

it("says who wrote a source and when, and leaves the year out when the work states none", () => {
  render(<SourceList sources={[paper, manual]} />);
  const said = screen.getAllByRole("listitem").map((item) => item.querySelector("p")?.textContent);
  expect(said).toEqual([
    "Ada Example and Ben Sample, 1975. Where the formula comes from.",
    "The Example Group. A shorter explanation, with pictures.",
  ]);
});

it("keeps each address as text, because nobody can click on paper", () => {
  render(<SourceList sources={[paper, manual]} />);
  expect(screen.getByText(paper.href)).toHaveClass("hidden", "print:block");
  expect(screen.getByText(manual.href)).toHaveClass("hidden", "print:block");
});

it("shows nothing at all for a term without sources", () => {
  const { container } = render(<SourceList sources={[]} />);
  expect(container).toBeEmptyDOMElement();
});
