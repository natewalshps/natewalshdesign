# SmoothUI Adoption Plan

**Goal:** Use [SmoothUI](https://smoothui.dev) components and blocks, animated with `motion`, for heroes, navigation, buttons, footer and section patterns — without losing the visual system and interaction decisions already made (INSTRUCTIONS.md §5).

**Status:** Complete. Phases 0–6 done (final QA results under Phase 6). Registry items installed: `dialog` and `lib` (the private-demo password modal and the nav's hover hook use them). Button, footer and header behavior were ported (see Phases 1–3).

---

## 1. Starting point: this is an adoption, not a migration

The site already runs the stack SmoothUI is built for:

| SmoothUI needs | We have |
|---|---|
| React 19 | `react@19.2` |
| Tailwind CSS v4 | `tailwindcss@4.3` via `@tailwindcss/vite` |
| shadcn/ui setup (`components.json`, `cn`, CSS-variable tokens) | Yes: `new-york` style, `@/components/ui`, `@/lib/utils` |
| `motion` | `motion@13.1`, already used in 11 files via `motion/react` |

SmoothUI is distributed as a **shadcn registry** (`@smoothui/<name>`, served from `https://smoothui.dev/r/{name}.json`). Components are **copied into the repo as source**, not installed as a black-box package. That matches the "own the code" rationale in INSTRUCTIONS.md §6, and it's what makes it possible to keep our styling: every component becomes ours to restyle.

**Key principle:** SmoothUI supplies *motion behavior and structure*. Our tokens, type, spacing and easing win every conflict. Pull a component in, then make it ours. Don't bend the site toward SmoothUI's demo look.

---

## 2. Decisions to keep (the guardrails)

Everything new is checked against this list before merge.

| Decision | Source of truth | How it's kept |
|---|---|---|
| Near-black `#111214` / off-white `#F6F5F2`, light-first, near-black hero band on Home | `src/index.css` `:root` / `.dark` | No SmoothUI CSS may define color. Components only use `bg-background`, `text-foreground`, `bg-primary`, etc. Hard-coded colors (`bg-zinc-900`, `text-white`, gradients) are swapped for tokens on import. |
| One restrained accent (teal placeholder) used only for links, tags, CTAs, focus ring | `--accent`, `--ring` | Remove decorative accent use (glows, gradient text, orbs) from blocks. |
| Two families: Montserrat display, Hind body | `--font-display`, `--font-sans` | Replace any `font-*` utilities a block ships with `font-display` / `font-sans`. |
| Shared page gutter | `--page-x` / `px-page` | Blocks' `container mx-auto px-4` → `px-page`, so new sections line up with the header and editorial rows. |
| Radius scale | `--radius` (0.5rem) | Keep `rounded-md/lg` mapped to tokens; strip `rounded-full` pills except where already used (header pill). |
| Signature easing `cubic-bezier(0.65, 0, 0.35, 1)` + page ease `[0.22, 1, 0.36, 1]` + roll ease `(0.7, 0, 0.2, 1)` | Spread across `Header.tsx`, `Loader.tsx`, `PageTransition.tsx`, `index.css` | **New:** centralize into `src/lib/motion.ts` (§4, Phase 0) and replace SmoothUI's default springs/eases with these tokens. |
| Restraint: motion supports hierarchy, never blocks content or scroll | INSTRUCTIONS.md §5 | Per-component review: no autoplay loops in reading areas, no scroll-jacking, entry animations ≤ ~600ms. |
| `prefers-reduced-motion` respected everywhere | `useReducedMotion()` in 5 components, CSS media query | Every SmoothUI import gets a reduced-motion check; add `<MotionConfig reducedMotion="user">` at the app root as a safety net. |
| Accessible mobile nav: focus trap, Escape to close, scroll lock, focus return | `Header.tsx` | Not negotiable. If a SmoothUI header block lacks these, we keep our logic and borrow only its animation. |
| Bespoke signature pieces: Home hero (curtain columns + dot matrix), Loader column wipe, Marquee, EditorialRows, ScrollText word reveal | `src/components/site/*` | Kept. These are the site's identity. SmoothUI isn't asked to replace them. |
| Content from Notion via `getContent()` / `content.json` | `src/lib/content.ts` | Blocks get their copy from props wired to `getContent`. No hard-coded marketing copy. |

---

## 3. Component mapping

Item names were confirmed against the live registry (`npx shadcn@latest search @smoothui`, 280 items) in Phase 0.

> **Never install `@smoothui/theme`.** It replaces the CSS variables with SmoothUI's docs neutrals and would overwrite our palette. Before installing any item, check with `npx shadcn@latest view @smoothui/<name>` for anything that writes `cssVars` or pulls in `theme`.

| Site piece | Current file | Approach | SmoothUI candidates |
|---|---|---|---|
| **Buttons / CTAs** | `ui/button.tsx` (shadcn cva) | **Adopt.** Bring in SmoothButton's press/hover motion. Keep our `Button` API (`variant`, `size`, `asChild`) so call sites don't change. | `smooth-button` (press motion); `magnetic-button` for the one primary CTA, at most |
| **Header / nav** | `layout/Header.tsx` (floating pill, hamburger → panel, full a11y) | **Graft, don't replace.** Use a SmoothUI header block as reference for link hover states, active-link indicator (shared `layoutId` underline) and panel stagger. Keep our state, focus, scroll-lock and breakpoint logic. | `header-1` (nav + mobile menu) as reference; `floating-navbar`, `fluid-hover-highlight` for the link hover; `rolling-text` to compare with our `.roll` |
| **Footer** | `layout/Footer.tsx` (single row, email + LinkedIn) | **Adopt + restyle.** The minimal single-row footer is closest to what we have. Optionally move to a larger editorial footer with a big "Let's talk" CTA. | `footer-4` (minimal single-row), `footer-1` (simple); `cta-1`/`cta-3` for an editorial "Let's talk" band (strip `cta-1`'s radial glow) |
| **Interior page heroes** | `site/Hero.tsx` (Work, About, Contact) | **Adopt** SmoothUI text-animation primitives for headline entry (per-word/line reveal). Strip gradient text and background effects. | `header-6` (minimal hero, clean type) as the base; text primitives `mask-reveal-up`, `line-by-line-slide`, `per-character-rise`, `reveal-text`. Skip `header-5` (gradient text) and `header-4` (3D grid). |
| **Home hero** | `site/HomeHero.tsx` | **Keep.** Optionally swap the inner headline reveal for a SmoothUI text primitive *only* if it reduces our code and matches `WordReveal`. | — |
| **Case study cards** | `site/CaseStudyCard.tsx` (deleted in Phase 5: unused) | **Evaluate.** Use a SmoothUI image/card hover-reveal if it beats our current hover (dek + pillar tag reveal). | `hover-image-list`, `scroll-image-reveal`, `tilt-card` (only if subtle) |
| **Pillar tags, badges** | `ui/badge.tsx`, `site/PillarTag.tsx` | **Leave.** Static elements. Motion would add noise. | — |
| **Contact** | `pages/Contact.tsx` | **Small adopt.** Copy-email-to-clipboard interaction with animated confirmation. | `button-copy` |
| **Page transitions** | `layout/PageTransition.tsx` | **Keep**, and fix: `exit` never runs today because there's no `AnimatePresence` keyed on route. | — |
| **Loader, Marquee, EditorialRows, ScrollText, Parallax** | `site/*` | **Keep.** | — |

---

## 4. Phased rollout

Each phase is its own PR with before/after screenshots. The site stays shippable after every phase.

### Phase 0: Foundations (no visual change)
1. **Network access:** allow `smoothui.dev` in whatever environment runs the CLI.
2. **Register the registry** in `components.json`:
   ```json
   "registries": { "@smoothui": "https://smoothui.dev/r/{name}.json" }
   ```
3. **Motion tokens:** create `src/lib/motion.ts` exporting `ease.standard` `[0.65,0,0.35,1]`, `ease.page` `[0.22,1,0.36,1]`, `ease.roll` `[0.7,0,0.2,1]`, `duration.{fast: .3, base: .45, slow: .9}`, plus a shared `reveal` variant. Refactor `Header`, `Loader` and `PageTransition` to import from it. This is the "retain decisions" anchor: every SmoothUI component gets wired to these tokens.
4. **Global reduced motion:** wrap the app in `<MotionConfig reducedMotion="user" transition={{ ease: ease.standard }}>` in `App.tsx`.
5. **Baseline:** Playwright screenshots of `/`, `/work`, `/work/:slug`, `/about`, `/contact` at mobile and desktop, plus bundle size from `vite build`.
6. **Folder convention:** install SmoothUI source to `src/components/smoothui/` (via `--path` or an alias), so its origin stays obvious and our `ui/` primitives stay clean.

**Phase 0 results:**

- [x] 1. Network: `smoothui.dev` added to the `natewalshdesign` cloud environment's allowlist. Registry search verified (280 items).
- [x] 2. `components.json` has the `@smoothui` registry.
- [x] 3. `src/lib/motion.ts` holds `ease.standard / out / reveal / roll` and `duration.fast / base / slow`. All 10 files that had inline bezier arrays now import from it. CSS twins live in `src/index.css` `@theme` as `--ease-*` (Tailwind utilities `ease-standard`, `ease-out-soft`, `ease-reveal`, `ease-roll`), used by `.roll`, `EditorialRows.css` and the menu icon. Durations at existing call sites were left as they are, so nothing shifts; new work uses the tokens.
- [x] 4. `<MotionConfig reducedMotion="user">` wraps the app in `App.tsx`.
- [x] 5. Baseline: `docs/baseline/*.png` (5 routes × desktop 1440 / mobile 390, reduced motion), captured with `scripts/visual-baseline.cjs`. Bundle on `main` before Phase 0: JS 482.41 kB (154.27 kB gzip), CSS 52.91 kB (9.84 kB gzip). After Phase 0: JS 482.74 kB (154.39 kB gzip), CSS 53.07 kB (9.88 kB gzip). Screenshots after Phase 0 are pixel-identical on 8 of 10. The two case-study shots differ only by the cover parallax's sub-pixel settle, which also varies between two runs of the baseline.
- [x] 6. `src/components/smoothui/` exists with a README covering install commands and the import checklist.

**Found during Phase 0:** `ParallaxImage` / `useParallax` keeps moving when reduced motion is on. Scroll-linked motion values aren't covered by `MotionConfig`. Fix in Phase 6 QA, or sooner.

### Phase 1: Buttons
- `npx shadcn@latest add @smoothui/smooth-button` and diff it against `ui/button.tsx`.
- Merge its motion (`whileTap`, hover) into our `Button`, keeping our cva variants and tokens. One button component, not two.
- Check: focus-visible ring, `asChild` links still work, reduced motion = no scale.

**Phase 1 results:**

- **Ported, not installed.** `smooth-button` depends on `@smoothui/tokens`, a `registry:theme` that adds 44+ color variables (brand, amber, blue, green, `smooth-50`…`1000`) plus `@utility` rules to `index.css`. That is a second palette, which breaks the color guardrail. Its behavior was ported into `src/components/ui/button.tsx` instead:
  - press feedback: `active:scale-[0.97]` on a 150 ms `ease-out-soft` transition (new `duration.press` token). Links don't scale.
  - `loading` prop: the spinner overlays the hidden label, so width never jumps. Sets `aria-busy` and `disabled`. Reduced motion swaps it instantly and stops the spin.
  - touch: `sm` and `icon` sizes get a 40×40 invisible hit area on coarse pointers.
  - `type="button"` by default, so a bare `Button` in a form no longer submits by accident. `PasswordGate` already passes `type="submit"`.
  - `cursor-pointer`, with `cursor-progress` while busy.
- **Kept as before:** our variants (`default/destructive/outline/secondary/ghost/link`), sizes, tokens, focus ring and the `asChild` (Radix Slot) API. Call sites are unchanged. Skipped from SmoothUI: the `color` axis, `candy`/`soft`/`solid` variants, `shape`, `prefix`/`suffix` and Safari force-press.
- **Verified:** 9 behavior checks in Playwright (press scale, no accidental submit, width stable while loading, aria-busy/disabled, recovery, icon padding, reduced motion, touch hit area, `asChild` links unwrapped). Screenshots match the baseline (Contact pixel-identical; case study differs only by the known parallax noise). Bundle: JS 482.74 → 484.77 kB (gzip 154.39 → 154.91), CSS 53.07 → 55.74 kB (gzip 9.88 → 10.42).
- **Rule going forward:** most `@smoothui/*` UI items list `tokens.json` as a registry dependency. Check each with `npx shadcn@latest view` first. Port the behavior when it pulls in `tokens`/`theme`, and install directly only when it doesn't.

### Phase 2: Footer
- Pull in the minimal footer block, restyle to tokens and `px-page`, wire to `getContent("contact.*")`.
- ~~Decide whether to grow it into an editorial "Let's work together" CTA footer (design call, see §6).~~ Decided: editorial version.

**Phase 2 results:**

- **Ported, not installed.** `footer-1`/`footer-4` depend on `@smoothui/tokens`, and `cta-1`/`cta-3` on `smooth-button` (and so on `tokens`). Rebuilt in `src/components/layout/Footer.tsx` with their motion behavior:
  - staggered `whileInView` entrances for columns and rows (footer-1), using `ease.out`. Triggered by `amount`, not a negative bottom margin, because the last row sits at the very bottom of the page.
  - underline-grow link hover (footer-4), as a reusable `.link-grow` class in `index.css`: a left-to-right underline on `--ease-standard`, tinted by `--link-line` and weighted by `--link-thickness`, wrapping across lines.
  - the CTA reveal (cta-1) uses our existing `WordReveal`, the same masked word rise as "Selected work".
  - Stripped: radial glow, gradients, the `candy` button, spring hover-scaling on icons, and the placeholder link columns.
- **Design:** a near-black closing band that bookends the Home hero. `.dark` on `<footer>` flips every token inside it, so nothing is hard-coded.
  - "Let's talk." CTA: eyebrow with an accent dot, oversized display headline, one-line pitch, and the email as the primary action (2px accent underline and a ↗ that nudges on hover). Hidden on `/contact`, where it would repeat the page.
  - Navigate / Connect / Based in columns. Active route highlighted.
  - Copyright, monogram, "Back to top" (`.roll` hover; smooth scroll, instant under reduced motion).
- **Content keys (add to Notion `Site Content` to edit without a deploy):** `footer.cta.eyebrow` ("Next step"), `footer.cta.headline` ("Let's talk."), `footer.cta.subhead` ("Hiring for creative leadership in health tech, or need a partner on a complex platform? I'd like to hear about it."). Until then the code fallbacks render. Email, LinkedIn and location reuse the existing `contact.*` keys.
- **Verified:** 10 Playwright checks pass: dark scope, CTA present, underline grows, all reveals settle visible, back to top, CTA hidden on `/contact`, labelled footer nav, headline not covered by Home's hero layers, reduced motion shows everything immediately with transitions off. Screenshots match the baseline except Contact, where the new footer now shows at the fold (baseline updated to match), and the known case-study parallax noise.
- **Bundle** (measured from clean `git archive` builds; Phase 0–1 numbers were taken from working-tree copies, which picked up extra files for Tailwind to scan): JS 484.77 → 488.25 kB (gzip 154.91 → 155.70), CSS 46.57 → 48.60 kB (gzip 9.16 → 9.59).

### Phase 3: Navigation
- Pull a header block into `smoothui/` as reference only.
- Port into `Header.tsx`: active-link `layoutId` indicator, hover treatment (or keep our `.roll` text roll), staggered mobile-panel items using `motion.ts` tokens.
- Regression-test keyboard: Tab cycles, Escape closes and returns focus, scroll lock releases.

**Done.** Grafted into `Header.tsx`. The existing a11y logic (focus trap, Escape, scroll lock, focus return) is unchanged.
- **Hover:** SmoothUI's `useFluidHover` hook (from `lib`) tracks the nearest link. A soft pill (`bg-foreground/[0.06]`) glides between links on `ease.out` / `duration.fast` and fades out when the pointer leaves. Our `.roll` text roll still plays on top; `.roll-host` lets the whole link padding trigger it.
- **Active link:** a 5px accent dot under the current route, shared through `layoutId`, slides to the new link on navigation (`duration.base`, `ease.standard`).
- **Scroll:** the header hides on scroll down and returns on scroll up (SmoothUI floating-navbar behavior). It never hides within 120px of the top, while the mobile menu is open, while focus is inside the header, or under reduced motion.
- **Not used:** the `fluid-hover-highlight` component. React Router's `NavLink` re-runs ref callbacks every render, and each call made the hook re-measure, which looped renders (~190/s) and kept the highlight stuck at opacity 0. Links are now registered once in an effect, and the highlight is a small always-mounted `motion.div` in `Header.tsx`.
- **Verified:** 14 Playwright checks pass: active dot placement and slide, highlight appears, glides and fades out, text roll still plays, hide on scroll down / show on scroll up / show on focus, reduced motion never hides, mobile menu focus-in, header stays while menu is open, Escape closes and returns focus. Screenshots match the baseline exactly except the new active dot (23 px per desktop page); mobile is unchanged.
- **Bundle:** JS 488.04 → 494.10 kB (gzip 158.09). The dialog chunk stays lazy..

### Phase 4: Heroes and text motion
- Add SmoothUI text-animation primitives. Rebuild `Hero.tsx` headline entry with them.
- Compare against `ScrollText`'s `WordReveal`. Keep whichever is smaller and better; don't ship two word-reveal systems.
- Home hero is untouched except, optionally, the headline primitive.

**Done.** Kept our `WordReveal` as the site's one word-reveal; no text primitive installed.
- **Why not SmoothUI's:** `mask-reveal-up` and `line-by-line-slide` animate whole lines you place by hand (`"\n"` or a `lines` array). Our headlines come from Notion and rewrap at every width, so fixed lines would break on mobile. `WordReveal` masks each word, so it rewraps naturally, and it's already the reveal on Home, "Selected work" and the footer CTA. `per-character-rise` was too busy for long headlines.
- **Borrowed from SmoothUI:** `mask-reveal-up`'s trigger option, as `trigger="view" | "mount"`. Heroes use `"mount"` so they play straight away; section headings keep `"view"`.
- **Interior `Hero`** (About, Contact, not-found pages) is rebuilt on `WordReveal`, header-6 style: eyebrow → headline word by word → subhead → actions. Supporting lines use a new `rise(delay)` helper in `motion.ts`, and `wordStagger` is a token now. Contact's own entrance wrapper was removed, since the hero animates its actions.
- **`keepLeading`:** each word mask has 0.08em of bottom padding for descenders, which adds that much to every line. The interior hero cancels it so its leading matches the old headline exactly. Home, sections and the footer keep the padding they already ship with.
- **Fixed during this phase:** the space after each word must stay a non-breaking space (`\u00a0`). A plain space collapses inside the inline-block mask and the words run together. There's a comment in the code now.
- **Home hero untouched.** It already used `WordReveal`.
- **Verified:** 15 Playwright checks pass. On About, Contact and the not-found page, words start under their masks and all settle, the `h1` label reads as the full sentence, and the eyebrow, subhead and actions all end visible. Contact's buttons show. Reduced motion means no travel. Home's below-the-fold "Selected work" still waits for scroll. Screenshots match the baseline except anti-aliasing and the Phase 3 nav dot. The one exception is Contact on desktop: "experience-led" no longer breaks at its hyphen, so the headline wraps "Let's talk about / experience-led strategy."
- **Bundle:** JS 494.10 → 494.06 kB.

### Phase 5: Section patterns
- Case study card hover, contact copy-email, any SmoothUI patterns that replace custom code one-for-one.
- Fix `PageTransition` exit animations (`AnimatePresence mode="wait"` keyed on `pathname`).

**Done.**
- **Case study cards:** `CaseStudyCard.tsx` was dead code (nothing imported it; Home and Work use `EditorialRows`). Deleted it, which takes 3.5 kB off the CSS. `EditorialRows` is a signature piece and keeps its own hover; no SmoothUI card was adopted.
- **Contact copy-email:** new `site/CopyEmail.tsx`, ported from SmoothUI's `button-copy`. It isn't installed, because it builds on `smooth-button`, which pulls in SmoothUI's tokens.
  - Clicking the email address copies it. The icon swaps Copy → Check with a short vertical blur, and "Copied" appears beside it in a polite live region. It resets after 2s.
  - If the clipboard is blocked, it says so and points to the Email button.
  - `button-copy`'s fake one-second "copying…" delay is dropped.
  - Hover uses the nav's soft pill (`bg-foreground/[0.06]`), not the ghost button's teal, which also hid the teal check.
- **Page transitions:** `App.tsx` wraps routes in `<AnimatePresence mode="wait">` keyed on `pathname`, with `<Routes location>`.
  - The old page fades and lifts out (`duration.fast`, `ease.standard`), then scroll resets in `onExitComplete`, then the new page enters (`duration.base`, `ease.out`). There's no jump to the top while the old page is still leaving.
  - The header offset (`pt-[86px]`, none on Home) moved from `<main>` onto each page's wrapper, so an exiting page keeps its own.
  - Reduced motion fades only.
  - The Home loader still plays once per load, thanks to its module-level flag.
- **Verified:** 18 Playwright checks pass.
  - Copy: clipboard gets the address, "Copied" is announced, the icon swaps, it resets, the clipboard-failure message shows, and the mailto button is still there.
  - Transitions: the old page fades out while still mounted, with no scroll jump mid-exit; the new page enters and scroll resets after; Home has no offset; back and forward work; the loader doesn't replay; first load fades in; the password modal still navigates; reduced motion has no travel.
  - The Phase 3 nav (14) and Phase 4 hero (15) suites still pass.
  - Screenshots match the baseline except Contact, where the email line is now the copy control.
- **Bundle:** JS 494.06 → 495.96 kB; CSS 52.60 → 49.08 kB.

### Phase 6: QA and docs
- Visual diff against the Phase 0 baseline. Lighthouse (CLS, TBT), bundle-size delta, axe scan, reduced-motion pass.
- Update INSTRUCTIONS.md §6 (stack table: "shadcn/ui + SmoothUI registry, motion") and README stack line ("Framer Motion" → "motion").

**Done.** Measured against the pre-migration site (the commit before Phase 0, `7bd6435`), both built from clean `git archive` copies and served with `vite preview`.

**Visual diff vs the Phase 0 baseline.** Home (desktop and mobile) and Work (mobile) are pixel-identical. Every other difference is intended:
- the nav's active-page dot (Phase 3)
- About and Contact headlines: anti-aliasing only, plus Contact's desktop wrap "Let's talk about / experience-led strategy." (Phase 4)
- Contact's email line, now the copy control (Phase 5)
- the case study cover, which no longer drifts under reduced motion (fixed here)

`docs/baseline/` now holds the post-migration screenshots, so future runs of `scripts/visual-baseline.cjs` compare against the finished site.

**Lighthouse 13.8** (median of 2 runs per page; mobile then desktop). Run in a sandbox without compression or a CDN, so compare before and after rather than reading the absolute numbers.

| Page | Perf (mobile) | Perf (desktop) | TBT mobile, ms | CLS mobile | LCP desktop, s |
|---|---|---|---|---|---|
| Home | 86 → 86 | 99 → 98 | 106 → 118 | 0 → 0 | 0.91 → 0.93 |
| Work | 82 → 79 | 98 → 98 | 62 → 84 | 0.016 → 0.019 | 1.14 → 1.13 |
| About | 95 → 94 | 100 → 100 | 98 → 136 | 0.002 → 0.032 | 0.53 → 0.80 |
| Contact | 94 → 93 | 100 → 100 | 84 → 136 | 0 → 0 | 0.51 → 0.81 |
| Case study | 84 → 92 | 98 → 96 | 178 → 178 | 0 → 0 | 1.08 → 1.41 |

- Every page stays in Lighthouse's "good" range for CLS (under 0.1) and TBT (under 200 ms).
- Interior heroes' desktop LCP rose by about 0.3 s, because the headline now rises in word by word. 0.8 s is still well under the 2.5 s "good" mark.
- About's small CLS comes from the web font swapping in (`display=swap`) while the headline animates.
- **Accessibility and SEO:** were 98–100 and 91–92; now 100 and 100 after the two fixes below.

**Bundle.** JS 482.41 → 496.06 kB (gzip 154.27 → 158.82, +4.6 kB), for `motion` features, the nav hover hook and the copy control. Base UI's dialog (67.76 kB, 22.95 kB gzip) is a separate chunk that loads only when a visitor hovers or clicks a locked demo. CSS 52.91 → 49.08 kB.

**axe-core 4.14 scan** (WCAG 2.0–2.2 A/AA plus best practices). It covers every page at desktop and mobile after scrolling through, plus the open mobile menu, the password modal (open and error states) and Contact's "Copied" state. **No violations** after one fix:
- **Fixed: heading order on Work.** The page jumped from its `h1` to `h3` row titles. `EditorialRows` takes a `heading` prop now; Work uses `h2`, and Home keeps `h3` under its "Selected work" `h2`. This predated the migration.

**Reduced-motion pass.** Every page was scrolled through with `prefers-reduced-motion: reduce`. Nothing travels or stays faded, the header never hides, the text roll and marquee are still, the scroll-scrubbed statement renders as plain text, and page transitions only fade. One fix:
- **Fixed: case study cover parallax** kept drifting with scroll. `useParallax` now returns no drift under reduced motion, because scroll-linked values bypass `MotionConfig`'s `reducedMotion`. Home's hero columns rest at a fixed position under reduced motion, which is intended.

**Also fixed:** there was no `robots.txt`. The SPA fallback served `index.html` at that path, which Lighthouse flagged as an invalid robots file. Added `public/robots.txt` (allow all).

**Password modal focus trap: verified.** The Phase 3 check that "failed" pressed Tab with zero delay. Base UI returns focus from its guard on the next tick, so synthetic keypresses with no gap can slip past it. At 16 ms between presses, faster than a held Tab key repeats, focus cycles correctly in plain Base UI and in our dialog. The suite now presses at 33 ms and passes 18/18.

**All suites on the final build:** nav 14/14, hero 15/15, Phase 5 18/18, modal 18/18, axe clean, Lighthouse accessibility and SEO 100 on the rechecked pages.

---

## 5. Per-component import checklist

Run this every time a SmoothUI item is added:

- [ ] Installed into `src/components/smoothui/` and the diff reviewed (registry items can pull extra npm deps; note each one)
- [ ] All colors → our tokens; no raw palette classes, gradients or glows
- [ ] Fonts → `font-display` / `font-sans`; spacing → `px-page` where it's page-level
- [ ] Easing/duration → `src/lib/motion.ts`; springs only where physically meaningful (press, drag)
- [ ] Reduced motion: renders final state with no movement
- [ ] Keyboard and screen reader: focus visible, no `aria-hidden` on real content, animated text still readable as one string
- [ ] Copy comes from props / `getContent`, not hard-coded
- [ ] `npm run build` and `npm run lint` clean; bundle delta noted in PR

---

## 6. Risks and open questions

| Item | Note / recommendation |
|---|---|
| **Visual dilution** | SmoothUI demos lean on gradients, orbs and glow. Risk: the site starts to look like a component library showcase. Mitigation: the §2 guardrails, plus taking motion *behavior* over *look*. |
| **Duplicate systems** | Two buttons, two word-reveals, two easing sets. Mitigation: merge into existing components; `motion.ts` is the single easing source. |
| **Header regression** | Our header has a11y logic SmoothUI blocks may not. Mitigation: graft only (Phase 3). |
| **Bundle weight** | `motion` is already paid for. Watch any extra deps that registry items pull in. |
| **Registry drift** | Copied source won't auto-update. That's intentional; re-pull deliberately if a fix lands upstream. |
| **Accent color still TBD** (INSTRUCTIONS §9) | Settle it before Phase 1, since buttons and CTAs are where it shows. |
| **Footer ambition** | Keep the minimal row, or move to a larger editorial CTA footer? Recommend the larger one. It's a strong closing moment for a hiring-manager audience. |
| **Shared block code** | Blocks depend on `@smoothui/shared`. Review what it brings in, especially any CSS variables, the first time a block is installed. |
