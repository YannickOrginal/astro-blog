# Astro Blog — Agent-Hinweise

Persönlicher Blog (Yannick Derouaux), Deutsch, `site: 'https://yannickorginal.de'`.

## Befehle (aus Projekt-Root)

| Befehl | Zweck |
|---|---|
| `npm install` | Setup (Voraussetzung: Node `>=22.23.4`) |
| `npm run dev` | Dev-Server auf `localhost:4321` |
| `npm run build` | Produktions-Build nach `dist/` |
| `npm run preview` | Build lokal prüfen |
| `npx astro check` | Typ-/Astro-Check (`@astrojs/check`) |
| `npm run generate-types` | `wrangler types` → generiert `worker-configuration.d.ts` |

Vor jedem Commit: `npx astro check` und `npm run build` fehlerfrei durchlaufen lassen (beide verifiziert bestanden). Kein Test-, Lint- oder Format-Setup (kein Vitest/ESLint/Prettier) und keine CI (kein `.github/`). Deploy manuell/via Wrangler.

## Architektur (kurz)

- Astro 7, `output: 'static'`, `astro.config.mjs`: MDX + Sitemap, Cloudflare-Adapter (`imageService: 'passthrough'`, `sessionKV: false`).
- Kein Tailwind — Styling über Plain CSS mit Design-Tokens in `src/styles/global.css` (3 Themes: `day`/`night`/`sunset` als Klassen auf `:root`, Toggle in `Header.astro`, Default `night`, localStorage `yd_theme`).
- `src/layouts/Layout.astro` ist die reale Basis für alle Seiten (Header + SwipeNavigation + AiBadge + globales CSS, `lang="de"`).
- Content Collections: `src/content/blog/*.md|mdx` mit Schema in `src/content.config.ts` (Glob-Loader; `title`, `description`, `pubDate`, `updatedDate?`, `heroImage?`, `tags[]`, `draft`, `aiAssisted`). Drafts immer via `getCollection('blog', ({ data }) => !data.draft)` filtern — nicht umgehen.
- Blog-URLs ausschließlich über `src/lib/slugs.ts` (`getPostSlug(id)` / `getPostUrl(id)`) aufbauen — Index, Detail-Route und RSS dürfen nicht driften.
- Seiten: `src/pages/index.astro` (Profil), `blog.astro` (Übersicht), `blog/[...slug].astro` (Detail, `getStaticPaths`), `rss.xml.js`, `about.astro`.
- Deploy: `wrangler.jsonc` — static assets aus `./dist` (Binding `ASSETS`), `compatibility_date 2026-10-12`, Flag `global_fetch_strictly_public`, `main` = `@astrojs/cloudflare/entrypoints/server`, Observability an. `tsconfig.json` referenziert `worker-configuration.d.ts` (generiert via `npm run generate-types`, nicht committed).

## Fallstricke (verifiziert)

- **Swipe-Navigation**: `Layout.astro` wrappt den Inhalt in `SwipeNavigation.astro` (dynamisch, alle Beiträge aus der Collection, `getPostUrl`, `define:vars`, `astro:page-load`). Routen-Reihenfolge: Home → Blog → alle Beiträge (neueste zuerst) → About. Für neue Route-Logik das dynamische Muster (`getCollection` + `define:vars`) als Referenz nehmen.
- **Header-Active-State** (`Header.astro`): `currentPath` wird aus `Astro.request.url` abgeleitet, aktiv-Status für `/blog` via `startsWith`.
- **Header/Swipe-JS:** `<script is:inline>` + `astro:page-load` — Setup läuft bei View Transitions/neuer Navigation erneut.
- **`npm install`:** `allowScripts` in `package.json` pinnt bestimmte Paketversionen (z. B. `workerd`); eine Versions-Erhöhung ohne `allowScripts`-Eintrag blockiert deren install-scripts still (z. B. `workerd`). Vor Deploy prüfen.
- `.gitignore` enthält `.wrangler/`, `.astro/`, `dist/`, `node_modules/`; `.aider*` ist bewusst entfernt (Aider nicht Teil des Setups).
- `heroImage`-Pfade in MDX relativ zu `src/content/blog/` (z. B. `../../assets/...`).
- Kein i18n-Routing; `lang="de"` in `Layout.astro`.
- `README.md` ist das Astro-Starter-Kit — keine Repo-Dokumentation; nicht als Quelle für Konventionen nutzen.

## Working Tree (uncommittet)

- Umbenennung in `src/lib/slugs.ts` (Exports `getPostSlug`/`getPostUrl`), Löschung toter Dateien (`BaseHead.astro`, `Card.astro`, `Footer.astro`, `FormattedDate.astro`, `HeaderLink.astro`, `BlogPost.astro`, `public/scripts/swipe.js`, `public/favicon.ico`, einige Assets/Fonts), `.gitignore`-Bereinigung, `global.css`-/`consts.ts`-/`blog.astro`-Anpassungen. **Nicht revertieren.**
