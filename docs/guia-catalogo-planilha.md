# Guia de Operação do Catálogo (Google Forms + Planilha Google)

Este guia permite que a equipe da **Rosa Charmosa** cadastre novos vestidos pelo celular (com fotos direto da galeria) e oculte/edite peças sem depender de código nem de suporte técnico.

---

## Como funciona no dia a dia da loja

1. **Cadastrar vestido novo (pelo celular — 30 segundos):**
   - A atendente abre o link do **Google Forms** salvo na tela inicial do celular.
   - Preenche Código, Nome, Cor, Ocasiões, Tamanhos, Modelagem e **anexa até 4 fotos direto da galeria**.
   - Toca em **Enviar**.
   - Em **1 a 2 minutos**, o vestido entra no site automaticamente (fotos otimizadas em WebP + página própria `/vestido/...`).
2. **Editar ou tirar um vestido do ar (na Planilha Google):**
   - A gerente abre a **Planilha Google** ligada ao formulário.
   - Para esconder uma peça sem apagar a linha, basta mudar a coluna `ativo` para `Não`.
   - Clica no menu superior **`Rosa Charmosa → Publicar alterações no site`** (ou aguarda a sincronização automática 2x ao dia).

---

## Configuração Inicial (feita 1 única vez na entrega)

### Passo 1 — Criar o Google Forms conectado à Planilha

Crie um formulário no [Google Forms](https://forms.google.com) com os campos abaixo (use nomes parecidos — o sincronizador aceita acentos, maiúsculas e variações):

| Pergunta no Forms | Tipo | Opções sugeridas |
| :--- | :--- | :--- |
| `Codigo` | Resposta curta | Ex.: `REF-015` (opcional — se vazio, gera automático) |
| `Nome` | Resposta curta (obrigatória) | Ex.: `Marsala Sereia` |
| `Cor` | Lista suspensa (obrigatória) | `Marsala`, `Verde Esmeralda`, `Verde Lima`, `Fúcsia`, `Dourado`, `Coral`, `Azul Royal`, `Azul Serenity`, `Champagne`, `Terracota`, `Preto`, `Vermelho`, `Amarelo`, `Marrom`, `Off-white`, `Azul Marinho`, `Lilás`, `Rosé` |
| `Ocasioes` | Caixas de seleção (múltipla) | `Madrinha`, `Formatura`, `Mãe dos Noivos`, `Debutante`, `Convidada` |
| `Tamanhos` | Caixas de seleção (múltipla) | `P`, `M`, `G`, `GG`, `Plus Size` |
| `Modelagem` | Múltipla escolha | `Princesa`, `Sereia`, `Evasê`, `Fluido`, `Reto` |
| `Descricao` | Parágrafo (opcional) | Se deixar vazio, o site cria uma descrição automática limpa |
| `Premium` | Múltipla escolha | `Não`, `Sim` |
| `Destaque` | Múltipla escolha | `Não`, `Sim` (destaques aparecem primeiro no topo e no Hero) |
| `Fotos` | **Upload de arquivo** (obrigatória) | Permitir apenas imagens · Máx. 5 arquivos · Máx. 10 MB |

Depois, na aba **Respostas** do Google Forms, clique em **"Vincular às Planilhas Google"** para criar a planilha automaticamente.

> **Dica:** Na planilha criada, você pode adicionar uma coluna extra no final chamada `ativo`. Linhas novas enviadas pelo formulário (com `ativo` em branco) são publicadas automaticamente como ativas (`Sim`); quando quiser ocultar uma peça, escreva `Não`.
>
> Se preferir começar sem formulário (só pela planilha), importe o arquivo modelo [`docs/modelo-planilha-catalogo.csv`](./modelo-planilha-catalogo.csv) em `Arquivo → Importar`.

---

### Passo 2 — Liberar visualização da pasta de fotos (1 única vez)

O Google Forms salva as fotos automaticamente numa pasta do Google Drive chamada **`<Nome do Formulário> (File responses)`**.

1. Abra essa pasta no Google Drive.
2. Clique com o botão direito → **Compartilhar**.
3. Em *Acesso geral*, altere para **"Qualquer pessoa com o link"** (papel **Leitor**).

Pronto! Toda foto nova enviada pelo formulário herdará essa permissão automaticamente — o build do site baixa a foto, corrige a orientação do celular e gera arquivos `.webp` leves servidos pelo próprio site.

---

### Passo 3 — Publicar a Planilha como CSV e conectar ao site

1. Na Planilha Google, vá em **`Arquivo → Compartilhar → Publicar na Web`**.
2. Escolha a aba do catálogo (ex.: `Respostas ao formulário 1`) e o formato **Valores separados por vírgula (.csv)**.
3. Clique em **Publicar** e copie o link gerado (`https://docs.google.com/spreadsheets/d/e/.../pub?output=csv`).
4. Configure esse link na variável de ambiente **`CATALOG_SHEETS_CSV_URL`**:
   - **Cloudflare Pages (recomendado ao migrar):** `Settings → Environment variables → Production`
   - **GitHub Pages (atual):** `Settings → Secrets and variables → Actions → Variables`

---

### Passo 4 — Publicação Automática (Google Apps Script)

Na Planilha Google, vá em **`Extensões → Apps Script`**, cole o código abaixo e salve.

#### Modo A — Cloudflare Pages ou Vercel (Recomendado: 1 URL simples)

1. No painel do Cloudflare Pages (`Settings → Builds & deployments → Deploy hooks`), crie um hook chamado `planilha-catalogo` e copie a URL.
2. Cole a URL em `DEPLOY_HOOK_URL` abaixo:

```javascript
const DEPLOY_HOOK_URL = 'COLE_AQUI_A_URL_DO_DEPLOY_HOOK_DO_CLOUDFLARE_OU_VERCEL';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Rosa Charmosa')
    .addItem('Publicar alterações no site', 'publicarNoSiteManual')
    .addToUi();
}

function dispararDeploy() {
  if (!DEPLOY_HOOK_URL || DEPLOY_HOOK_URL.indexOf('http') !== 0) {
    throw new Error('Configure a DEPLOY_HOOK_URL no Apps Script.');
  }
  const response = UrlFetchApp.fetch(DEPLOY_HOOK_URL, {
    method: 'post',
    muteHttpExceptions: true,
  });
  return response.getResponseCode();
}

function publicarNoSiteManual() {
  const code = dispararDeploy();
  SpreadsheetApp.getUi().alert(
    code >= 200 && code < 300
      ? 'Atualização enviada! Em cerca de 1 a 2 minutos o site estará atualizado.'
      : 'Não foi possível acionar a publicação (HTTP ' + code + ').'
  );
}

// Dispara automaticamente sempre que uma atendente envia um vestido pelo Google Forms
function onFormSubmit() {
  Utilities.sleep(3000); // aguarda o Google consolidar a linha
  dispararDeploy();
}
```

3. No menu esquerdo do Apps Script, clique em **Acionadores (relógio) → Adicionar acionador**:
   - Função: `onFormSubmit`
   - Origem do evento: `Da planilha`
   - Tipo de evento: `Ao enviar formulário`

#### Modo B — Enquanto estiver no GitHub Pages

Se quiser acionar o build direto no GitHub Actions antes de migrar para Cloudflare Pages, substitua a função `dispararDeploy()` acima por:

```javascript
const GITHUB_REPO = 'jeanjonatas/rosa-charmosa';
const GITHUB_TOKEN = 'SEU_PERSONAL_ACCESS_TOKEN_COM_PERMISSAO_CONTENTS_WRITE';

function dispararDeploy() {
  const response = UrlFetchApp.fetch(
    'https://api.github.com/repos/' + GITHUB_REPO + '/dispatches',
    {
      method: 'post',
      headers: {
        Authorization: 'Bearer ' + GITHUB_TOKEN,
        Accept: 'application/vnd.github+json',
      },
      contentType: 'application/json',
      payload: JSON.stringify({ event_type: 'sync-catalog' }),
      muteHttpExceptions: true,
    }
  );
  return response.getResponseCode();
}
```

---

## Checklist rápido de migração para Cloudflare Pages (com domínio próprio)

Quando registrar o domínio oficial (ex.: `rosacharmosavestidos.com.br`):

1. No [Cloudflare Pages](https://pages.cloudflare.com), conecte este repositório GitHub:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node version:** `NODE_VERSION=22`
2. Adicione as variáveis de ambiente (`PUBLIC_SITE_URL=https://rosacharmosavestidos.com.br`, `CATALOG_SHEETS_CSV_URL`, `PUBLIC_GOOGLE_REVIEW_URL` e IDs de Analytics/Pixel/Ads).
3. Em **Custom domains**, conecte o domínio próprio (SSL automático).
4. Crie o **Deploy Hook** e cole a URL no Apps Script da Planilha Google.
5. Na bio do Instagram, aponte direto para `https://rosacharmosavestidos.com.br/?utm_source=instagram&utm_medium=bio`.
