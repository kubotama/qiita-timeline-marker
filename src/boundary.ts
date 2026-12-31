/** 前回の最新日時以前の、最初のエントリーの位置。なければ -1 */
export const findBoundary = (
  times: string[],
  lastSeenAt: string | undefined,
) => (lastSeenAt ? times.findIndex((time) => time <= lastSeenAt) : -1)

/** 区切りより上のエントリー数(重複を除く) */
export const countNew = (times: string[], index: number) =>
  new Set(times.slice(0, index)).size
