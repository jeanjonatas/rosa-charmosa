import type { APIRoute } from 'astro';
import { MODELAGENS, OCASIOES, catalogSource, getCorInfo, vestidos } from '~/data/vestidos';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') ?? 'https://rosacharmosavestidos.com.br';
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const rootUrl = `${origin}${base}`;

  const toAbsoluteUrl = (imgPath: string) =>
    imgPath.startsWith('http') ? imgPath : `${rootUrl}${imgPath.startsWith('/') ? imgPath : `/${imgPath}`}`;

  // Export only dresses with real photographic images (exclude SVG placeholders)
  const items = vestidos
    .map((v) => {
      const realImages = v.imagens
        .filter((img) => Boolean(img) && !img.toLowerCase().endsWith('.svg'))
        .map(toAbsoluteUrl);
      if (realImages.length === 0) return null;

      const corInfo = getCorInfo(v.cor);
      return {
        id: v.id,
        codigo: v.codigo,
        nome: v.nome,
        descricao: v.descricao,
        cor: v.cor,
        corLabel: corInfo.label,
        corHex: corInfo.hex,
        modelagem: v.modelagem,
        modelagemLabel: MODELAGENS[v.modelagem] ?? v.modelagem,
        ocasioes: v.ocasioes.map((o) => OCASIOES[o] ?? o),
        tamanhos: v.tamanhos,
        imagens: realImages,
        destaque: Boolean(v.destaque),
        premium: Boolean(v.premium),
        url: `${rootUrl}/vestido/${v.id}`,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return new Response(
    JSON.stringify(
      {
        brand: 'Rosa Charmosa',
        source: catalogSource,
        generatedAt: new Date().toISOString(),
        vestidos: items,
      },
      null,
      2
    ),
    {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
      },
    }
  );
};
