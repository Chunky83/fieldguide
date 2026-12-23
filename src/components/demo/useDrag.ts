import { bindDrag } from "@ui-sdk/core";
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";

const ARROWS: Record<string, readonly [x: number, y: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

interface DragOptions<Start> {
  from: () => Start;
  // `x` and `y` are the distance from where the drag began, in pixels.
  move: (start: Start, x: number, y: number) => void;
  // Pixels per arrow key press. Shift goes four times as far.
  step?: number;
}

export function useDrag<Start>({ from, move, step = 8 }: DragOptions<Start>) {
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0) return;
      const start = from();
      const { clientX, clientY } = event;
      stop.current?.();
      stop.current = bindDrag(event.currentTarget, event.nativeEvent, {
        cancelOnEscape: true,
        onMove: ({ x, y }) => move(start, x - clientX, y - clientY),
        onEnd: (_, canceled) => canceled && move(start, 0, 0),
      });
    },
    onKeyDown(event: KeyboardEvent) {
      const arrow = ARROWS[event.key];
      if (!arrow) return;
      event.preventDefault();
      const distance = event.shiftKey ? step * 4 : step;
      move(from(), arrow[0] * distance, arrow[1] * distance);
    },
  };
}
