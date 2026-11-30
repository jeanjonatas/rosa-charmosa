import type { APIRoute } from 'astro';
import { CONTATO, MODELAGENS, OCASIOES, getCorInfo, vestidos } from '~/data/vestidos';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const origin = site?.toString().replace(/\/$/, '') ?? 'https://rosacharmosavestidos.com.br';
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const rootUrl = `${origin}${base}`;

  const dressLines = vestidos.map((v) => {
    const cor = getCorInfo(v.cor).label;
    const mod = MODELAGENS[v.modelagem];
    const ocasioes = v.ocasioes.map((o) => OCASIOES[o]).join(', ');
    return `- [${v.nome} (${v.codigo})](${rootUrl}/vestido/${v.id}): Cor ${cor}, modelagem ${mod}, tamanhos ${v.tamanhos.join('/')}, ocasiões: ${ocasioes}.${v.premium ? ' Linha Premium.' : ''}`;
  });

  const content = [
    `# ${CONTATO.nome} — ${CONTATO.tagline}`,
    '',
    `> Loja de aluguel de vestidos de festa em Goiânia-GO (Setor Campinas). ${CONTATO.claim}.`,
    '',
    '## Informações da Loja',
    `- Endereço: ${CONTATO.endereco.rua}, ${CONTATO.endereco.bairro}, ${CONTATO.endereco.cidade} - ${CONTATO.endereco.estado}, CEP ${CONTATO.endereco.cep}`,
    `- Horário de atendimento: ${CONTATO.horario.semana} | ${CONTATO.horario.sabado} | ${CONTATO.horario.domingo}`,
    `- WhatsApp para agendamento de prova: ${CONTATO.telefone} (https://wa.me/${CONTATO.whatsapp})`,
    `- Instagram: @${CONTATO.instagramHandle} (${CONTATO.instagramUrl})`,
    `- Google Maps: ${CONTATO.mapsUrl}`,
    '',
    '## Como Funciona a Locação',
    '1. Escolha e agendamento: a cliente navega pelo catálogo online e agenda a prova pelo WhatsApp.',
    '2. Ajuste sob medida: costureira própria ajusta o vestido ao corpo da cliente.',
    '3. Retirada: a peça é retirada 1 dia antes do evento com conferência completa.',
    '4. Devolução sem lavar: devolução no primeiro dia útil após o evento; a lavagem fica por conta da Rosa Charmosa.',
    '',
    '## Ocasiões Atendidas',
    '- Madrinhas de casamento',
    '- Formandas (Formatura)',
    '- Mães dos noivos',
    '- Debutantes (15 anos)',
    '- Convidadas de festas e casamentos',
    '',
    '## Catálogo Online',
    `- [Página inicial e catálogo completo](${rootUrl}/)`,
    `- [Política de Privacidade](${rootUrl}/privacidade)`,
    '',
    '## Vestidos em Destaque no Acervo',
    ...dressLines,
    '',
  ].join('\n');

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
