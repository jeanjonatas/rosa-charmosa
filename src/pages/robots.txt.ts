import type { APIRoute } from 'astro';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') ?? 'https://rosacharmosavestidos.com.br';
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const sitemapUrl = `${origin}${base}/sitemap-index.xml`;

  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /avaliar',
    '',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
