# SmoothUI components

Source pulled from the [SmoothUI](https://smoothui.dev) shadcn registry (`@smoothui`, configured in `components.json`). It lives here, apart from `src/components/ui`, so it's always clear what came from the registry.

## Adding a component

```bash
# confirm the name first
npx shadcn@latest search @smoothui
npx shadcn@latest view @smoothui/<name>

# install into this folder
npx smoothui-cli add <name> --path src/components/smoothui
```

The shadcn CLI (`npx shadcn@latest add @smoothui/<name>`) also works, but it writes to the `ui` alias, so move the file here afterwards.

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
