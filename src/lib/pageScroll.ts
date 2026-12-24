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

// As far as Chrome moves the box for the same key: a page is seven eighths of what shows.
export function keyDistance(key: string, shift: boolean, box: Element) {
  const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(box);
  const hidden = (parseFloat(scrollPaddingTop) || 0) + (parseFloat(scrollPaddingBottom) || 0);
  const page = Math.trunc((box.clientHeight - hidden) * 0.875);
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
