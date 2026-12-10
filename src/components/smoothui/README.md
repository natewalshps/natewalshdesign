# SmoothUI components

Source pulled from the [SmoothUI](https://smoothui.dev) shadcn registry (`@smoothui`, configured in `components.json`). It lives here, apart from `src/components/ui`, so it's always clear what came from the registry.

## Adding a component

```bash
# confirm the name and check its dependencies first
npx shadcn@latest search @smoothui
npx shadcn@latest view @smoothui/<name>
```

Then install it with whichever of these works where you are:

- `npx smoothui-cli add <name> --path src/components/smoothui`: interactive (it asks for confirmation), so it needs a real terminal.
- `npx shadcn@latest add @smoothui/<name>`: also contacts ui.shadcn.com, which the cloud environment doesn't allow.
- By hand (always works): fetch `https://smoothui.dev/r/<name>.json` and each registry dependency it lists, write every `files[].content` to `src/<target>`, then `npm i` its `dependencies`. `dialog` and `lib` were installed this way.

**Installed so far:** `dialog` (+ `lib`). `dialog` is used by `src/components/site/PrivateAccessDialog.tsx`; `lib/use-fluid-hover.ts` drives the desktop nav highlight in `src/components/layout/Header.tsx`.

**Gotcha:** don't pass `registerItem` through a `NavLink` `ref`. NavLink re-runs ref callbacks every render, each call re-measures, and renders loop. Register items in an effect instead (see `Header.tsx`).

**Local edits to registry code:** `lib/animation.ts` points `EASE_OUT`, `EASE_IN_OUT` and `OVERLAY_TRANSITION` at `@/lib/motion`, so SmoothUI components run on the site's curves. Keep that edit if `lib` is ever pulled again.

**Never install `@smoothui/theme` or `@smoothui/tokens`.** Both write their own color variables into `src/index.css`. Many UI items, `smooth-button` included, list `tokens` as a registry dependency, so `add` would pull it in. Run `view` first. When an item depends on `tokens`, port its behavior into our component, as `src/components/ui/button.tsx` does.

## Before it ships

Run the per-component checklist in `docs/smoothui-migration-plan.md` §5:

- Colors use our tokens only (`bg-background`, `text-foreground`, `bg-primary`, `text-accent`). No raw palette classes, gradients or glows.
- Fonts are `font-display` / `font-sans`. Page-level spacing is `px-page`.
- Easing and durations come from `@/lib/motion` (`ease.standard`, `ease.out`, `ease.reveal`, `ease.roll`). Use springs only for physical interactions such as press and drag.
- With reduced motion on, the component renders its final state.
- Copy comes from props / `getContent()`, never hard-coded.
- `npm run build` and `npm run lint` pass, and the bundle-size change is noted in the PR.

Registry source is copied, not linked: upstream fixes come in only when someone deliberately pulls the component again.
