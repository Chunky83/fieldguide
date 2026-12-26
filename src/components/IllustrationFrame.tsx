import { useEffect, useRef, useState } from "react";

const theme = () => (document.documentElement.classList.contains("dark") ? "dark" : "light");

function rulesOf(sheet: CSSStyleSheet) {
  try {
    return Array.from(sheet.cssRules);
  } catch {
    // A browser extension may add a sheet that the page is not allowed to read.
    return [];
  }
}

// The page in the frame is a document of its own, so it has to be told about the app's fonts.
function fontFaces() {
  const rules = Array.from(document.styleSheets).flatMap(rulesOf);
  const faces = rules.map((rule) => rule.cssText).filter((text) => text.startsWith("@font-face"));
  return `<style>${faces.join("\n")}</style>`;
}

// Shows the illustration.html of a term in the colors and fonts of the app, as tall as it wants to be.
export function IllustrationFrame({ page }: { page: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number>();
  // The first theme is part of the text, so the page never shows itself in the other one.
  const [text] = useState(() =>
    page.replace("<html", `<html data-theme="${theme()}"`).replace("</head>", `${fontFaces()}</head>`),
  );

  useEffect(() => {
    const follow = new MutationObserver(() => {
      const root = frame.current?.contentDocument?.documentElement;
      if (root) root.dataset.theme = theme();
    });
    follow.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => follow.disconnect();
  }, []);

  function fit() {
    const inside = frame.current?.contentWindow as (Window & typeof globalThis) | null | undefined;
    if (!inside) return;
    const { body } = inside.document;
    const measure = () => setHeight(Math.ceil(body.getBoundingClientRect().height));
    measure();
    new inside.ResizeObserver(measure).observe(body);
  }

  return (
    <>
      <iframe
        ref={frame}
        title="Illustration"
        srcDoc={text}
        onLoad={fit}
        style={{ height }}
        className="block min-h-80 w-full border-0 print:hidden"
      />
      <p className="fg-note hidden p-4 print:block">This drawing moves, so it only shows on a screen.</p>
    </>
  );
}
