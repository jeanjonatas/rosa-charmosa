# Rosa Charmosa — Catálogo

Site de catálogo da **Rosa Charmosa**, loja de locação de vestidos de festa em Goiânia-GO.

- 📍 R. Quintino Bocaiúva, 862 · Setor Campinas · Goiânia-GO
- 📱 WhatsApp (62) 98515-3577
- 📷 [@rosacharmosavestidos](https://www.instagram.com/rosacharmosavestidos)

## Stack

- [Astro 5](https://astro.build) + TypeScript
- [Tailwind CSS 4](https://tailwindcss.com)
- [Solid.js](https://solidjs.com) para ilhas interativas (filtros, galeria)
- [Keen Slider](https://keen-slider.io) para carrossel de fotos
- [Sharp](https://sharp.pixelplumbing.com) para otimização automática de fotos em WebP no build
- Deploy portável: GitHub Pages (preview) ou Cloudflare Pages / Vercel / Netlify (domínio próprio)

## Rodar local

```bash
npm install
npm run dev
```

Abre em `http://localhost:4321`.

## Build e sincronização do catálogo

```bash
npm run sync:catalog  # opcional: sincroniza planilha Google -> src/data/vestidos.synced.json + WebP
npm run build         # roda sync:catalog + astro check + astro build → dist/
npm run preview       # serve dist/ localmente
```

## Alimentar o catálogo (Google Forms + Planilha Google)

A equipe da loja pode cadastrar vestidos pelo celular via **Google Forms** (com upload de fotos) e gerenciar/ocultar peças na **Planilha Google**, sem mexer em código:

- Modelo importável: [`docs/modelo-planilha-catalogo.csv`](docs/modelo-planilha-catalogo.csv)
- Guia passo a passo (Forms + Drive + Apps Script + migração Cloudflare Pages): [`docs/guia-catalogo-planilha.md`](docs/guia-catalogo-planilha.md)

Quando `CATALOG_SHEETS_CSV_URL` não está configurada, o site usa automaticamente o catálogo local de fallback em `src/data/vestidos.ts`.

## Domínio, Medição e Variáveis de Ambiente

Veja [`.env.example`](.env.example) para todas as variáveis suportadas:
- `PUBLIC_SITE_URL` / `PUBLIC_BASE_PATH` (portabilidade de domínio para sair do GitHub Pages)
- `CATALOG_SHEETS_CSV_URL` (CSV publicado da Planilha Google)
- `PUBLIC_GOOGLE_REVIEW_URL` (link direto de avaliação do Google usado em `/avaliar`)
- `PUBLIC_GTM_ID`, `PUBLIC_GA4_ID`, `PUBLIC_GOOGLE_ADS_ID`, `PUBLIC_GOOGLE_ADS_WA_LABEL`, `PUBLIC_META_PIXEL_ID`

## Estrutura

```
src/
├── components/     # Header, Hero, Catalogo, VestidoCard, Filtros, Galeria, Analytics, Footer, etc.
├── data/           # vestidos.ts (loader + fallback + CONTATO), depoimentos.ts
├── layouts/        # Base.astro (SEO, fonts, JSON-LD)
├── pages/          # index.astro, vestido/[id].astro, avaliar.astro, privacidade.astro, 404.astro, robots.txt.ts, llms.txt.ts
├── styles/         # global.css (tokens, animações)
└── utils/          # asset.ts (BASE_URL), tracking.ts (dataLayer, Pixel, GA4, Ads, UTMs)

scripts/
└── sync-catalog.mjs # Sincroniza Planilha Google/Forms + baixa e converte fotos Drive/URL para WebP

docs/
├── modelo-planilha-catalogo.csv
└── guia-catalogo-planilha.md
```
