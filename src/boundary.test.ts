import { expect, test } from "vitest"
import { findBoundary } from "./boundary"

test("前回読んだ位置を返す", () => {
  expect(findBoundary(["c", "b", "a"], "b")).toBe(1)
})

test("記録がなければ -1", () => {
  expect(findBoundary(["a"], undefined)).toBe(-1)
})

test("「もっと読む」で重複しても、最初の区切りを返す", () => {
  const times = [
    "2026-12-23T10:00:00Z",
    "2026-12-23T09:00:00Z",
    "2026-12-23T08:00:00Z",
    "2026-12-23T09:00:00Z", // ここから重複
    "2026-12-23T08:00:00Z",
    "2026-12-23T07:00:00Z",
  ]
  expect(findBoundary(times, "2026-12-23T08:00:00Z")).toBe(2)
})
