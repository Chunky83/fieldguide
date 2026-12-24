// Up and down only: nothing here scrolls sideways.
export function wholeInSight(node: Element) {
  const { top, bottom } = node.getBoundingClientRect();
  if (top < 0 || bottom > window.innerHeight) return false;
  for (let box = node.parentElement; box; box = box.parentElement) {
    if (getComputedStyle(box).overflowY === "visible") continue;
    const edge = box.getBoundingClientRect().top + box.clientTop;
    if (top < edge || bottom > edge + box.clientHeight) return false;
  }
  return true;
}
