/** 前回の最新日時以前の、最初のエントリーの位置。なければ -1 */
export const findBoundary = (
  times: string[],
  lastSeenAt: string | undefined,
) => (lastSeenAt ? times.findIndex((time) => time <= lastSeenAt) : -1)
