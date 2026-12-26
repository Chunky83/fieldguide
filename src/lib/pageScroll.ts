const LINE = 40;

// The nearest box around a node that has something of its own to scroll up and down.
export function ownScroller(node: Element) {
  for (let box: Element | null = node; box && box !== document.body; box = box.parentElement) {
    const { overflowY } = getComputedStyle(box);
    if ((overflowY === "auto" || overflowY === "scroll") && box.scrollHeight > box.clientHeight) return box;
  }
  return null;
}

// Whether the control in focus needs this key for itself. What it leaves over may scroll the page.
export function keepsKey(control: Element, key: string) {
  if (control.matches("textarea, select, input[type=range], [role=slider], [contenteditable]")) return true;
  if (key === "PageDown" || key === "PageUp") return false;
  if (control.matches("input")) return true;
  if (key === " ") return control.matches("button, summary, [role]");
  if (key === "Home" || key === "End") return false;
  return control.matches("[role=radio], [role=tab], [role=option], [role=menuitem]");
}

// As far as Chrome moves the box for the same key: a page is seven eighths of what shows. On a Mac
// it is all but 40px of that, once that is more.
export function keyDistance(key: string, shift: boolean, box: Element) {
  const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(box);
  const hidden = (parseFloat(scrollPaddingTop) || 0) + (parseFloat(scrollPaddingBottom) || 0);
  const shows = box.clientHeight - hidden;
  const part = Math.trunc(shows * 0.875);
  const page = navigator.platform.startsWith("Mac") ? Math.max(part, shows - 40) : part;
  switch (key) {
    case "ArrowDown":
      return LINE;
    case "ArrowUp":
      return -LINE;
    case "PageDown":
      return page;
    case "PageUp":
      return -page;
    case " ":
      return shift ? -page : page;
    case "End":
      return box.scrollHeight;
    case "Home":
      return -box.scrollHeight;
    default:
      return 0;
  }
}

// Puts a box that glides in a place at once, and keeps it there. On a sharp screen Chrome draws a glide apart
// from the page, and what it drew since they last met still moves the box, up to three frames later.
// So for those frames the box is put back. Returns how to call that off.
export function jump(box: Element, top: number) {
  box.scrollTo({ top, behavior: "instant" });
  const at = box.scrollTop;
  let frames = 3;
  let next = requestAnimationFrame(function hold() {
    if (Math.abs(box.scrollTop - at) >= 1) box.scrollTo({ top, behavior: "instant" });
    if (--frames > 0) next = requestAnimationFrame(hold);
  });
  return () => cancelAnimationFrame(next);
}
