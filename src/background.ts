import { findBoundary } from "./boundary"

const KEY = "topEntries"
const SELECTOR = 'article h2 a[href*="/items/"]'

// 以下の2つはページ内で実行されるので、外の変数や関数は使えない
const collectIds = (selector: string) =>
  document.querySelector("[data-qtm-boundary]")
    ? null // 表示済み
    : [...document.querySelectorAll<HTMLAnchorElement>(selector)].map(
        (a) => new URL(a.href).pathname,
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

  const [{ result: ids }] = await chrome.scripting.executeScript({
    target,
    func: collectIds,
    args: [SELECTOR],
  })
  if (!ids?.length) return

  const stored = await chrome.storage.local.get(KEY)
  const previous = (stored[KEY] as string[] | undefined) ?? []
  const index = findBoundary(ids, previous)

  // 前回の位置がまだ読み込まれていなければ、記録を残して「?」を表示
  const notFound = previous.length > 0 && index < 0
  await chrome.action.setBadgeText({ ...target, text: notFound ? "?" : "" })
  if (notFound) return

  if (index >= 0) {
    await chrome.scripting.executeScript({
      target,
      func: mark,
      args: [SELECTOR, index],
    })
  }
  await chrome.storage.local.set({ [KEY]: [...new Set(ids)].slice(0, 5) })
})
