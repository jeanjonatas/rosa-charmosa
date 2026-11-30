import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SYNCED_JSON_PATH = path.join(ROOT, 'src', 'data', 'vestidos.synced.json');
const SYNCED_IMG_DIR = path.join(ROOT, 'public', 'img', 'vestidos', 'synced');

function loadDotEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function slugify(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const BASE_CORES = {
  'verde-esmeralda': { label: 'Verde Esmeralda', hex: '#2F6F55' },
  'fucsia': { label: 'Fúcsia', hex: '#D4425E' },
  'preto': { label: 'Preto', hex: '#1A1A1A' },
  'verde-lima': { label: 'Verde Lima', hex: '#C6D63A' },
  'marsala': { label: 'Marsala', hex: '#8F2F3A' },
  'dourado': { label: 'Dourado', hex: '#C9A961' },
  'amarelo': { label: 'Amarelo', hex: '#E8B94D' },
  'terracota': { label: 'Terracota', hex: '#6B3A2A' },
  'coral': { label: 'Coral', hex: '#E68562' },
  'vermelho': { label: 'Vermelho', hex: '#B91C1C' },
  'marrom': { label: 'Marrom', hex: '#3D2817' },
  'azul-royal': { label: 'Azul Royal', hex: '#1E3A9F' },
  'azul-serenity': { label: 'Azul Serenity', hex: '#A4B8DC' },
  'champagne': { label: 'Champagne', hex: '#D4B896' },
  'off-white': { label: 'Off-white', hex: '#EFE7DB' },
};

const EXTRA_COR_PALETTE = {
  'azul-marinho': { label: 'Azul Marinho', hex: '#1E2D5A' },
  'azul-tiffany': { label: 'Azul Tiffany', hex: '#66C2B5' },
  'azul': { label: 'Azul', hex: '#2B5B9E' },
  'verde-menta': { label: 'Verde Menta', hex: '#7AC7A7' },
  'verde-oliva': { label: 'Verde Oliva', hex: '#6B7A3E' },
  'verde-musgo': { label: 'Verde Musgo', hex: '#4B5B32' },
  'verde': { label: 'Verde', hex: '#2E7D5B' },
  'lilas': { label: 'Lilás', hex: '#B695C0' },
  'lavanda': { label: 'Lavanda', hex: '#C5B4E3' },
  'roxo': { label: 'Roxo', hex: '#6B3480' },
  'rosa-bebe': { label: 'Rosa Bebê', hex: '#F3C1D1' },
  'rosa-chiclete': { label: 'Rosa Chiclete', hex: '#E85C90' },
  'rosa-pink': { label: 'Rosa Pink', hex: '#D93B7A' },
  'rosa': { label: 'Rosa', hex: '#E9A8B8' },
  'rose': { label: 'Rosé', hex: '#D99B9B' },
  'vinho': { label: 'Vinho', hex: '#6E1E2B' },
  'nude': { label: 'Nude', hex: '#D8B9A3' },
  'bege': { label: 'Bege', hex: '#D7C3A5' },
  'prata': { label: 'Prata', hex: '#BFC4CC' },
  'laranja': { label: 'Laranja', hex: '#E07A3F' },
  'branco': { label: 'Branco', hex: '#F7F5F0' },
};

const COR_LOOKUP = new Map();
for (const [slug, info] of Object.entries({ ...BASE_CORES, ...EXTRA_COR_PALETTE })) {
  COR_LOOKUP.set(slug, { slug, ...info });
  COR_LOOKUP.set(normalizeText(info.label), { slug, ...info });
}
COR_LOOKUP.set('serenity', { slug: 'azul-serenity', ...BASE_CORES['azul-serenity'] });
COR_LOOKUP.set('esmeralda', { slug: 'verde-esmeralda', ...BASE_CORES['verde-esmeralda'] });
COR_LOOKUP.set('lima', { slug: 'verde-lima', ...BASE_CORES['verde-lima'] });
COR_LOOKUP.set('royal', { slug: 'azul-royal', ...BASE_CORES['azul-royal'] });
COR_LOOKUP.set('champanhe', { slug: 'champagne', ...BASE_CORES['champagne'] });
COR_LOOKUP.set('off white', { slug: 'off-white', ...BASE_CORES['off-white'] });
COR_LOOKUP.set('pink', { slug: 'fucsia', ...BASE_CORES['fucsia'] });

const OCASIAO_ALIASES = new Map([
  ['madrinha', 'madrinha'],
  ['madrinhas', 'madrinha'],
  ['formatura', 'formatura'],
  ['formanda', 'formatura'],
  ['formandas', 'formatura'],
  ['mae dos noivos', 'mae-dos-noivos'],
  ['maes dos noivos', 'mae-dos-noivos'],
  ['mae de noivos', 'mae-dos-noivos'],
  ['maes de noivos', 'mae-dos-noivos'],
  ['mae da noiva', 'mae-dos-noivos'],
  ['mae do noivo', 'mae-dos-noivos'],
  ['mae-dos-noivos', 'mae-dos-noivos'],
  ['debutante', 'debutante'],
  ['debutantes', 'debutante'],
  ['15 anos', 'debutante'],
  ['quinze anos', 'debutante'],
  ['convidada', 'convidada'],
  ['convidadas', 'convidada'],
  ['festa', 'convidada'],
  ['casamento', 'convidada'],
]);

const TAMANHO_ORDER = ['P', 'M', 'G', 'GG', 'Plus Size'];
const TAMANHO_ALIASES = new Map([
  ['pp', 'P'],
  ['p', 'P'],
  ['36', 'P'],
  ['38', 'P'],
  ['m', 'M'],
  ['40', 'M'],
  ['42', 'M'],
  ['g', 'G'],
  ['44', 'G'],
  ['gg', 'GG'],
  ['46', 'GG'],
  ['xg', 'Plus Size'],
  ['xgg', 'Plus Size'],
  ['plus', 'Plus Size'],
  ['plus size', 'Plus Size'],
  ['48', 'Plus Size'],
  ['50', 'Plus Size'],
  ['52', 'Plus Size'],
  ['54', 'Plus Size'],
]);

const MODELAGEM_ALIASES = new Map([
  ['sereia', 'sereia'],
  ['semi sereia', 'sereia'],
  ['evase', 'evase'],
  ['a', 'evase'],
  ['linha a', 'evase'],
  ['fluido', 'fluido'],
  ['fluida', 'fluido'],
  ['esvoacante', 'fluido'],
  ['princesa', 'princesa'],
  ['rodado', 'princesa'],
  ['reto', 'reto'],
  ['reta', 'reto'],
  ['tubinho', 'reto'],
  ['midi', 'reto'],
]);

const MODELAGEM_LABELS = {
  sereia: 'Sereia',
  evase: 'Evasê',
  fluido: 'Fluido',
  princesa: 'Princesa',
  reto: 'Reto',
};

function detectDelimiter(csvText) {
  const firstLine = csvText.split(/\r?\n/).find((l) => l.trim().length > 0) ?? '';
  let inQuotes = false;
  let commas = 0;
  let semicolons = 0;
  for (let i = 0; i < firstLine.length; i++) {
    const ch = firstLine[i];
    if (ch === '"') inQuotes = !inQuotes;
    else if (!inQuotes && ch === ',') commas++;
    else if (!inQuotes && ch === ';') semicolons++;
  }
  return semicolons > commas ? ';' : ',';
}

function parseCsv(rawText) {
  const text = rawText.replace(/^\uFEFF/, '');
  const delimiter = detectDelimiter(text);
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.length > 0));
}

function parseBool(value, defaultValue = false) {
  const norm = normalizeText(value);
  if (!norm) return defaultValue;
  if (['sim', 's', 'true', '1', 'x', 'ok', 'yes', 'y', 'ativo', 'publicado', 'visivel'].includes(norm)) {
    return true;
  }
  if (['nao', 'n', 'false', '0', 'no', 'inativo', 'oculto', 'off', 'rascunho'].includes(norm)) {
    return false;
  }
  return defaultValue;
}

function resolveColumnMap(headers) {
  const map = {
    ativo: -1,
    codigo: -1,
    nome: -1,
    cor: -1,
    ocasioes: -1,
    tamanhos: -1,
    modelagem: -1,
    descricao: -1,
    destaque: -1,
    premium: -1,
    photoCols: [],
  };

  headers.forEach((raw, idx) => {
    const h = normalizeText(raw);
    if (!h) return;

    if (map.ativo === -1 && ['ativo', 'status', 'exibir', 'exibir no site', 'publicado', 'disponivel', 'visivel'].includes(h)) {
      map.ativo = idx;
    } else if (map.codigo === -1 && ['codigo', 'cod', 'ref', 'referencia', 'codigo da peca', 'codigo do vestido'].includes(h)) {
      map.codigo = idx;
    } else if (map.nome === -1 && ['nome', 'nome do vestido', 'titulo', 'vestido', 'modelo', 'nome da peca'].includes(h)) {
      map.nome = idx;
    } else if (map.cor === -1 && ['cor', 'cor principal', 'tonalidade'].includes(h)) {
      map.cor = idx;
    } else if (map.ocasioes === -1 && ['ocasioes', 'ocasiao', 'indicado para', 'evento', 'eventos'].includes(h)) {
      map.ocasioes = idx;
    } else if (map.tamanhos === -1 && ['tamanhos', 'tamanho', 'grade', 'numeracao', 'tamanhos disponiveis'].includes(h)) {
      map.tamanhos = idx;
    } else if (map.modelagem === -1 && ['modelagem', 'corte', 'estilo', 'caimento'].includes(h)) {
      map.modelagem = idx;
    } else if (map.descricao === -1 && ['descricao', 'detalhes', 'observacoes', 'sobre o vestido', 'texto'].includes(h)) {
      map.descricao = idx;
    } else if (map.destaque === -1 && ['destaque', 'capa', 'home', 'em destaque', 'destacar na home'].includes(h)) {
      map.destaque = idx;
    } else if (map.premium === -1 && ['premium', 'linha premium', 'exclusivo'].includes(h)) {
      map.premium = idx;
    } else if (
      /^(foto|fotos|imagem|imagens)(\s+\d+)?$/.test(h) ||
      h.includes('foto') ||
      h.includes('imagem')
    ) {
      map.photoCols.push(idx);
    }
  });

  return map;
}

function extractDriveId(url) {
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];
  const openMatch = url.match(/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)/);
  if (openMatch) return openMatch[1];
  const lh3Match = url.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match) return lh3Match[1];
  return null;
}

function splitMulti(raw) {
  return String(raw ?? '')
    .split(/[,;|\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function extractPhotoInputs(row, photoCols) {
  const urls = [];
  for (const colIdx of photoCols) {
    const cell = row[colIdx];
    if (!cell) continue;
    // Google Forms separates multiple uploaded Drive links with ", "
    const parts = cell
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const part of parts) {
      if (part.startsWith('http://') || part.startsWith('https://') || part.startsWith('/')) {
        urls.push(part);
      }
    }
  }
  return [...new Set(urls)];
}

async function fetchImageBuffer(url) {
  const driveId = extractDriveId(url);
  const candidates = driveId
    ? [
        `https://drive.google.com/uc?export=download&id=${driveId}`,
        `https://lh3.googleusercontent.com/d/${driveId}=w1600`,
      ]
    : [url];

  let lastError = 'Falha desconhecida';
  for (const candidate of candidates) {
    try {
      const res = await fetch(candidate, {
        redirect: 'follow',
        headers: { 'User-Agent': 'RosaCharmosaCatalogSync/1.0' },
        signal: AbortSignal.timeout(25000),
      });
      if (!res.ok) {
        lastError = `HTTP ${res.status}`;
        continue;
      }
      const contentType = (res.headers.get('content-type') ?? '').toLowerCase();
      const buf = Buffer.from(await res.arrayBuffer());
      const head = buf.subarray(0, 64).toString('utf8').trim().toLowerCase();
      if (contentType.includes('text/html') || head.startsWith('<!doctype') || head.startsWith('<html')) {
        lastError = driveId
          ? 'Link do Google Drive retornou HTML (verifique se a pasta está compartilhada como "Qualquer pessoa com o link pode ver")'
          : 'URL retornou página HTML em vez de imagem';
        continue;
      }
      if (buf.length < 256) {
        lastError = 'Arquivo de imagem vazio ou inválido';
        continue;
      }
      return buf;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }
  throw new Error(lastError);
}

async function resolveImagePath(sourceUrl, dressSlug) {
  // Local static image already inside public/
  if (sourceUrl.startsWith('/')) {
    const localFile = path.join(ROOT, 'public', sourceUrl.replace(/^\//, ''));
    if (!fs.existsSync(localFile)) {
      console.warn(`[sync-catalog] Aviso: arquivo local não encontrado: ${sourceUrl}`);
      return null;
    }
    return sourceUrl;
  }

  fs.mkdirSync(SYNCED_IMG_DIR, { recursive: true });
  const hash = crypto.createHash('sha1').update(sourceUrl).digest('hex').slice(0, 10);
  const fileName = `${dressSlug}-${hash}.webp`;
  const targetFile = path.join(SYNCED_IMG_DIR, fileName);
  const publicPath = `/img/vestidos/synced/${fileName}`;

  if (fs.existsSync(targetFile) && fs.statSync(targetFile).size > 500) {
    return publicPath;
  }

  try {
    const rawBuf = await fetchImageBuffer(sourceUrl);
    await sharp(rawBuf)
      .rotate()
      .resize({ width: 900, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(targetFile);
    return publicPath;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`[sync-catalog] Aviso: erro ao processar imagem (${sourceUrl}): ${msg}`);
    return null;
  }
}

async function readCsvSource(source) {
  if (source.startsWith('file://')) {
    const filePath = fileURLToPath(source);
    return fs.readFileSync(filePath, 'utf8');
  }
  if (!source.startsWith('http://') && !source.startsWith('https://')) {
    const resolved = path.resolve(ROOT, source);
    return fs.readFileSync(resolved, 'utf8');
  }

  const res = await fetch(source, {
    redirect: 'follow',
    headers: { 'User-Agent': 'RosaCharmosaCatalogSync/1.0' },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ao baixar planilha`);
  }
  return res.text();
}

async function main() {
  loadDotEnv();
  const csvUrl = (process.env.CATALOG_SHEETS_CSV_URL ?? '').trim();

  if (!csvUrl) {
    if (process.env.KEEP_SYNCED_CATALOG !== 'true' && fs.existsSync(SYNCED_JSON_PATH)) {
      fs.unlinkSync(SYNCED_JSON_PATH);
    }
    console.log('[sync-catalog] CATALOG_SHEETS_CSV_URL não configurada — usando catálogo local (src/data/vestidos.ts).');
    return;
  }

  console.log(`[sync-catalog] Sincronizando catálogo a partir de: ${csvUrl}`);
  let csvText;
  try {
    csvText = await readCsvSource(csvUrl);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`[sync-catalog] Aviso: não foi possível ler a planilha (${msg}). Mantendo catálogo fallback.`);
    return;
  }

  const rows = parseCsv(csvText);
  if (rows.length < 2) {
    console.warn('[sync-catalog] Aviso: planilha sem linhas de dados. Mantendo catálogo fallback.');
    return;
  }

  const headers = rows[0];
  const cols = resolveColumnMap(headers);
  if (cols.nome === -1 || cols.photoCols.length === 0) {
    console.warn(
      `[sync-catalog] Aviso: colunas obrigatórias não encontradas (nome=${cols.nome}, fotos=${cols.photoCols.length}). Cabeçalhos lidos: ${headers.join(', ')}`
    );
    return;
  }

  const extraCores = {};
  const vestidos = [];
  const usedIds = new Set();

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const rowNum = r + 1;

    const ativo = cols.ativo === -1 ? true : parseBool(row[cols.ativo], true);
    if (!ativo) continue;

    const nome = (row[cols.nome] ?? '').trim();
    if (!nome) {
      console.warn(`[sync-catalog] Linha ${rowNum} ignorada: nome vazio.`);
      continue;
    }

    const rawCodigo = cols.codigo === -1 ? '' : (row[cols.codigo] ?? '').trim();
    const codigo = rawCodigo || `REF-${String(vestidos.length + 1).padStart(3, '0')}`;

    const baseId = slugify(`${codigo}-${nome}`) || `vestido-${rowNum}`;
    let id = baseId;
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${baseId}-${suffix++}`;
    }
    usedIds.add(id);

    // Cor
    const rawCor = cols.cor === -1 ? '' : (row[cols.cor] ?? '').trim();
    const corNorm = normalizeText(rawCor);
    let corEntry = COR_LOOKUP.get(slugify(rawCor)) ?? COR_LOOKUP.get(corNorm);
    if (!corEntry) {
      const corSlug = slugify(rawCor) || 'marsala';
      const corLabel = rawCor || 'Marsala';
      corEntry = { slug: corSlug, label: corLabel, hex: '#8A6B72' };
    }
    if (!BASE_CORES[corEntry.slug]) {
      extraCores[corEntry.slug] = { label: corEntry.label, hex: corEntry.hex };
    }

    // Ocasiões
    const rawOcasioes = cols.ocasioes === -1 ? [] : splitMulti(row[cols.ocasioes]);
    const ocasioesSet = new Set();
    for (const item of rawOcasioes) {
      const matched = OCASIAO_ALIASES.get(normalizeText(item));
      if (matched) ocasioesSet.add(matched);
    }
    const ocasioes = ocasioesSet.size > 0 ? [...ocasioesSet] : ['convidada'];

    // Tamanhos
    const rawTamanhos = cols.tamanhos === -1 ? [] : splitMulti(row[cols.tamanhos]);
    const tamanhosSet = new Set();
    for (const item of rawTamanhos) {
      const matched = TAMANHO_ALIASES.get(normalizeText(item));
      if (matched) tamanhosSet.add(matched);
    }
    const tamanhos =
      tamanhosSet.size > 0
        ? TAMANHO_ORDER.filter((t) => tamanhosSet.has(t))
        : ['P', 'M', 'G'];

    // Modelagem
    const rawModelagem = cols.modelagem === -1 ? '' : (row[cols.modelagem] ?? '').trim();
    const modelagem = MODELAGEM_ALIASES.get(normalizeText(rawModelagem)) ?? 'fluido';

    // Flags
    const destaque = cols.destaque === -1 ? false : parseBool(row[cols.destaque], false);
    const premium = cols.premium === -1 ? false : parseBool(row[cols.premium], false);

    // Descrição
    const rawDescricao = cols.descricao === -1 ? '' : (row[cols.descricao] ?? '').trim();
    const descricao =
      rawDescricao ||
      `Vestido ${corEntry.label.toLowerCase()} em modelagem ${MODELAGEM_LABELS[modelagem].toLowerCase()}, disponível para locação na Rosa Charmosa (Setor Campinas, Goiânia).`;

    // Fotos
    const photoInputs = extractPhotoInputs(row, cols.photoCols);
    const imagens = [];
    for (const inputUrl of photoInputs) {
      const resolved = await resolveImagePath(inputUrl, id);
      if (resolved) imagens.push(resolved);
    }

    if (imagens.length === 0) {
      console.warn(`[sync-catalog] Linha ${rowNum} (${codigo} — ${nome}) ignorada: nenhuma foto válida.`);
      continue;
    }

    vestidos.push({
      id,
      codigo,
      nome,
      descricao,
      cor: corEntry.slug,
      ocasioes,
      tamanhos,
      modelagem,
      imagens,
      ...(destaque ? { destaque: true } : {}),
      ...(premium ? { premium: true } : {}),
    });
  }

  if (vestidos.length === 0) {
    console.warn('[sync-catalog] Aviso: nenhum vestido ativo válido retornado pela planilha. Mantendo catálogo fallback.');
    return;
  }

  const payload = {
    source: 'sheets',
    syncedAt: new Date().toISOString(),
    vestidos,
    extraCores,
  };

  fs.writeFileSync(SYNCED_JSON_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(
    `[sync-catalog] Concluído: ${vestidos.length} vestido(s) sincronizado(s) (${Object.keys(extraCores).length} cor(es) extra(s)).`
  );
}

main().catch((err) => {
  console.error('[sync-catalog] Erro inesperado:', err);
  process.exit(1);
});
