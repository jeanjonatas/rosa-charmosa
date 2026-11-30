import { defineConfig } from 'astro/config';
import solid from '@astrojs/solid-js';
import sitemap from '@astrojs/sitemap';
import tailwind from '@tailwindcss/vite';

// Portable domain & base path configuration:
// - Production custom domain (Cloudflare Pages / Vercel / Netlify / custom DNS):
//     set PUBLIC_SITE_URL=https://rosacharmosavestidos.com.br (runs at root '/')
// - GitHub Pages preview (default when GITHUB_ACTIONS=true without PUBLIC_SITE_URL):
//     runs at https://jeanjonatas.github.io/rosa-charmosa
const customSiteUrl = process.env.PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
const customBasePath = process.env.PUBLIC_BASE_PATH?.trim();
const isGhPagesPreview = process.env.GITHUB_ACTIONS === 'true' && !customSiteUrl;

const site = customSiteUrl || (isGhPagesPreview ? 'https://jeanjonatas.github.io' : 'https://rosacharmosavestidos.com.br');
const base = customBasePath || (isGhPagesPreview ? '/rosa-charmosa' : undefined);

export default defineConfig({
  site,
  base,
  integrations: [
    solid(),
    sitemap({
      filter: (page) => !page.endsWith('/avaliar/') && !page.endsWith('/avaliar') && !page.endsWith('/404/'),
    }),
  ],
  vite: {
    plugins: [tailwind()],
  },
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
    },
  },
  build: {
    inlineStylesheets: 'auto',
  },
});
