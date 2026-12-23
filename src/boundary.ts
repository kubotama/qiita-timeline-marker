/** 前回の記録に含まれる最初のエントリーの位置。なければ -1 */
export const findBoundary = (current: string[], previous: string[]) =>
  current.findIndex((id) => previous.includes(id))
