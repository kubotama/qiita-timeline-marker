import { expect, test } from "vitest"
import { findBoundary } from "./boundary"

test("前回読んだ位置を返す", () => {
  expect(findBoundary(["c", "b", "a"], ["b", "a"])).toBe(1)
})

test("記録がなければ -1", () => {
  expect(findBoundary(["a"], [])).toBe(-1)
})
