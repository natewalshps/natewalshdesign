/**
 * Screenshot every route at desktop + mobile, for before/after visual diffs
 * across the SmoothUI phases (docs/smoothui-migration-plan.md §4).
 *
 *   npm run build && npx vite preview --port 4173 &
 *   node scripts/visual-baseline.cjs http://localhost:4173 docs/baseline
 *
 * Needs Playwright (`npm i -D playwright` locally if it isn't installed globally).
 * Runs with reduced motion so entrance animations don't make the shots flaky.
 * The case study cover uses a scroll-linked parallax spring that settles a
 * pixel or two differently on each load, so expect small diffs there.
 */
const { chromium } = require("playwright")

const [, , base = "http://localhost:4173", out = "docs/baseline"] = process.argv
const routes = [
  ["home", "/"],
  ["work", "/work"],
  ["case-study", "/work/genentech"],
  ["about", "/about"],
  ["contact", "/contact"],
]
const viewports = [
  ["desktop", { width: 1440, height: 900 }],
  ["mobile", { width: 390, height: 844 }],
]

;(async () => {
  const browser = await chromium.launch()
  for (const [vName, viewport] of viewports) {
    for (const [rName, path] of routes) {
      const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: "reduce" })
      await page.goto(base + path, { waitUntil: "networkidle" })
      // Home waits out the intro loader.
      await page.waitForTimeout(rName === "home" ? 2500 : 1200)
      await page.screenshot({ path: `${out}/${rName}-${vName}.png` })
      await page.close()
    }
  }
  await browser.close()
})()
