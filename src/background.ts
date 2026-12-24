import { findBoundary } from "./boundary"

const KEY = "lastSeenAt"
const SELECTOR = "article header time[datetime]"

const collectTimes = (selector: string) =>
  document.querySelector("[data-qtm-boundary]")
    ? null
    : [...document.querySelectorAll<HTMLTimeElement>(selector)].map(
        (e) => e.dateTime,
      )

const mark = (selector: string, index: number) => {
  const link = document.querySelectorAll(selector)[index]
  const entry = link?.closest("article") ?? link
  if (!(entry instanceof HTMLElement)) return
  entry.setAttribute("data-qtm-boundary", "")
  entry.style.borderTop = "4px solid #e5484d"
  entry.scrollIntoView({ block: "center" })
}

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id || !tab.url?.startsWith("https://qiita.com/timeline")) return
  const target = { tabId: tab.id }

  const [{ result: times }] = await chrome.scripting.executeScript({
    target,
    func: collectTimes,
    args: [SELECTOR],
  })
  if (!times?.length) return

  const stored = await chrome.storage.local.get(KEY)
  const lastSeenAt = stored[KEY] as string | undefined
  const index = findBoundary(times, lastSeenAt)
  const notFound = lastSeenAt !== undefined && index < 0
  // バッジと線の表示は今のまま
  await chrome.action.setBadgeText({ ...target, text: notFound ? "?" : "" })
  if (notFound) return

  if (index >= 0) {
    await chrome.scripting.executeScript({
      target,
      func: mark,
      args: [SELECTOR, index],
    })
  }

  await chrome.storage.local.set({ [KEY]: times[0] })
})
