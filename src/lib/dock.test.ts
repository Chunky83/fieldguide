import { expect, it } from "vitest";
import { promptMayFloat } from "@/lib/dock";

it("lets the prompt float while it hides a fifth of the picture at most", () => {
  const small = { pictureBottom: 699, pictureHeight: 331, promptHeight: 197 };
  expect(promptMayFloat({ ...small, windowHeight: 900 })).toBe(true);
  expect(promptMayFloat({ ...small, windowHeight: 800 })).toBe(false);

  const tall = { pictureBottom: 909, pictureHeight: 416, promptHeight: 363 };
  expect(promptMayFloat({ ...tall, windowHeight: 1010 })).toBe(false);
  expect(promptMayFloat({ ...tall, windowHeight: 1189 })).toBe(true);
  expect(promptMayFloat({ ...tall, windowHeight: 1188 })).toBe(false);
});
