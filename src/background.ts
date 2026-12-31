import { countNew, findBoundary } from "./boundary"

const KEY = "lastSeenAt"
const SELECTOR = "article header time[datetime]"
const MAX_CLICKS = 10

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

let running = false
void chrome.action.setBadgeBackgroundColor({ color: "#e5484d" }) // 区切り線と同じ赤
void chrome.action.setBadgeTextColor({ color: "#ffffff" })

chrome.action.onClicked.addListener(async (tab) => {
  if (running || !tab.id || !tab.url?.startsWith("https://qiita.com/timeline"))
    return
  running = true
  const target = { tabId: tab.id }

  try {
    const stored = await chrome.storage.local.get(KEY)
    const lastSeenAt = stored[KEY] as string | undefined

    // 1. "…" を表示する前に、今のバッジを覚えておく
    let badge = await chrome.action.getBadgeText(target)
    await chrome.action.setBadgeText({ ...target, text: "…" })

    for (let clicks = 0; ; clicks++) {
      const [{ result: times }] = await chrome.scripting.executeScript({
        target,
        func: collectTimes,
        args: [SELECTOR],
      })
      if (!times?.length) break // 表示済み、またはエントリーなし

      const index = findBoundary(times, lastSeenAt)
      // 2. 区切りが見つかったときの if の中で、件数を設定する
      badge = index >= 0 ? String(countNew(times, index)) : ""
      if (index >= 0 || lastSeenAt === undefined) {
        if (index >= 0) {
          await chrome.scripting.executeScript({
            target,
            func: mark,
            args: [SELECTOR, index],
          })
        }
        await chrome.storage.local.set({ [KEY]: times[0] })
        break
      }

      const [{ result: loaded }] =
        clicks < MAX_CLICKS
          ? await chrome.scripting.executeScript({
              target,
              func: loadMore,
              args: [SELECTOR],
            })
          : [{ result: false }]
      if (!loaded) {
        await chrome.action.setBadgeText({ ...target, text: "?" })
        return
      }
    }
    // 3. ループの後は、空文字の代わりに badge を表示する
    await chrome.action.setBadgeText({ ...target, text: badge })
  } finally {
    running = false
  }
})

// ページ内で実行される。エントリーが増えたら true
const loadMore = (selector: string) => {
  const button = [...document.querySelectorAll("button")].find(
    (b) => b.textContent?.trim() === "もっと読む",
  )
  if (!button) return Promise.resolve(false)

  const count = () => document.querySelectorAll(selector).length
  const before = count()

  return new Promise<boolean>((resolve) => {
    const finish = (loaded: boolean) => {
      observer.disconnect()
      clearTimeout(timer)
      resolve(loaded)
    }
    const observer = new MutationObserver(() => {
      if (count() > before) finish(true)
    })
    const timer = setTimeout(() => finish(false), 10_000)

    // 変化を見逃さないように、クリックの前に監視を始める
    observer.observe(document.body, { childList: true, subtree: true })
    button.scrollIntoView({ block: "center" })
    button.click()
  })
}
