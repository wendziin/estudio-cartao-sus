# TASK: Estúdio do Cartão SUS — repositório PWA para Render
> Created: 2026-12-30 | Updated: 2026-12-30 21:12

## Goal
Transformar o arquivo único "Personalizador de Cartão do SUS" em um repositório completo, instalável como app web (PWA) e pronto para deploy no Render via GitHub. (Atualizado em 2026-12-30 com a versão `(4).html`.)

## Plan
- [x] Ler o HTML original e identificar recursos externos (Tailwind CDN, jsPDF CDN, Google Fonts)
- [x] Criar estrutura do projeto (`public/`, `server.mjs`, `scripts/`, `render.yaml`)
- [x] Adicionar tags PWA, manifesto, service worker, ícones e botão "Instalar App"
- [x] Servidor Node estático sem dependências com `/healthz` e fallback SPA
- [x] Testar servidor local com curl
- [x] Criar repositório no GitHub e fazer push
- [x] Atualizar `public/index.html` com a versão `(3).html` e reaplicar patch PWA
- [x] Subir cache do service worker para `estudio-cartao-sus-v2`
- [x] Atualizar `public/index.html` com a versão `(4).html` e subir cache do SW para `v3`
- [ ] Deploy no Render (feito pelo usuário no painel)

## Log
### 2026-12-30
- Copiado HTML original (202557 bytes) para `public/index.html`; patch com tags PWA, botão `btnInstallApp` e registro de SW — `grep -c` → manifest 1, btnInstallApp 2, serviceWorker.register 1
- Ícones gerados — `node scripts/generate-icons.mjs` → `icon-192.png` 21730 B, `icon-512.png` 59832 B, `icon-maskable-512.png` 58886 B, `apple-touch-icon-180.png` 19848 B — exit 0
- Checagem de sintaxe — `node --check server.mjs && node --check public/sw.js && node --check scripts/generate-icons.mjs` → OK — exit 0
- Manifest válido — `node -e "JSON.parse(...)"` → manifest JSON ok — exit 0
- Servidor local `PORT=3117 node server.mjs`:
  - `/healthz` → HTTP 200 `application/json`
  - `/` → 200 `text/html; charset=utf-8` 204843 bytes
  - `/manifest.webmanifest` → 200 `application/manifest+json; charset=utf-8`
  - `/sw.js` → 200 `text/javascript; charset=utf-8`
  - `/icons/icon-512.png` → 200 `image/png` 59832 bytes
  - `/nope.js` → 404
  - `/qualquer-rota` → 200 `text/html` (fallback SPA)
  - HTML servido contém "Estúdio do Cartão SUS" (grep → 3)
- Commit e push — `gh repo create wendziin/estudio-cartao-sus --public --source=. --remote=origin --push` → `https://github.com/wendziin/estudio-cartao-sus`, `* [new branch] HEAD -> main` — exit 0
- Conferência remota — `gh repo view wendziin/estudio-cartao-sus` → PUBLIC, branch `main`; `gh api .../contents` lista `.gitignore LICENSE README.md TASK.md package.json public render.yaml scripts server.mjs` — exit 0

### 2026-12-30 (atualização para `(3).html`)
- Copiado `/storage/emulated/0/Download/Personalizador de Cartão do SUS (3).html` (208103 bytes, 4233 linhas) para `public/index.html`; `diff -u` contra a versão 3 mostra só os 3 blocos do patch PWA (head, `btnInstallApp`, registro do SW). Novidade da versão 3: "Click-to-Configure" (clicar em elemento do cartão e pular para o ajuste) — exit 0
- Patch PWA reaplicado — `grep -c "manifest.webmanifest\|btnInstallApp\|serviceWorker.register\|initPreviewClickToConfig" public/index.html` → 5 (todas presentes) — exit 0
- Sintaxe dos 2 scripts inline — `node -e` extraindo `<script>` e `new Function(...)` → `blocos inline: 2 sintaxe: ok` — exit 0
- `public/sw.js` cache `estudio-cartao-sus-v1` → `estudio-cartao-sus-v2`; `node --check public/sw.js` → sw-ok — exit 0
- Servidor local `PORT=3118 node server.mjs`: `/` → 200 `text/html; charset=utf-8` 210396 bytes; `/sw.js` → 200 `text/javascript; charset=utf-8`; `/healthz` → 200; `grep -c initPreviewClickToConfig` no HTML servido → 1

### 2026-12-30 (atualização para `(4).html`)
- Copiado `/storage/emulated/0/Download/Personalizador de Cartão do SUS (4).html` (210152 bytes, 4268 linhas) para `public/index.html`; `diff -u` contra a versão 4 mostra só os 3 blocos do patch PWA — exit 0. Novidade da versão 4: controle `bgOffsetX`/`bgOffsetY` (posição do fundo) e botão "Centralizar fundo", aplicados também no PNG/PDF
- Patch PWA reaplicado — `grep -c "manifest.webmanifest\|btnInstallApp\|serviceWorker.register\|bgOffsetX" public/index.html` → 12 — exit 0
- Sintaxe dos 2 scripts inline — `node -e ... new Function` → `blocos inline: 2 sintaxe: ok` — exit 0
- `public/sw.js` cache `v2` → `v3`; `node --check public/sw.js` → sw-ok — exit 0
- Servidor local `PORT=3119 node server.mjs`: `/` → 200 `text/html; charset=utf-8` 212445 bytes; `/sw.js` → 200; `/healthz` → 200; `grep -c bgOffsetX` no HTML servido → 8

## Unverified / Pending
- **Renderização no navegador e instalação PWA**: não testado em navegador (sem Chrome no ambiente). O app não foi aberto visualmente.
- **Service worker em uso real** (offline e cache de CDNs): não testado em navegador/dispositivo.
- **Deploy no Render**: pendente, feito pelo usuário.
- **Botão "Instalar App"**: só aparece quando o navegador dispara `beforeinstallprompt`; não observado em uso real.
- **Click-to-Configure da versão 3**: só checada a sintaxe; cliques e rolagem não testados em navegador (sem Chrome no ambiente).
- **Posição do fundo (versão 4)**: só checada a sintaxe; sliders e exportação não testados em navegador (sem Chrome no ambiente).

## Errors & Fixes
| Error | Cause | Fix | Evidence |
|-------|-------|-----|----------|
| Só 2 de 4 ícones gerados e servidor não subiu | cadeia com `&` no fim rodou em background e foi cortada | rodar comando em foreground e usar processo em background separado | 4 ícones listados em `public/icons`; servidor respondeu 200 em `/healthz` |

## Current State
Repositório criado em https://github.com/wendziin/estudio-cartao-sus (público, branch `main`). Contém o app em `public/index.html` (versão `(4).html` com Click-to-Configure e posição do fundo + patch PWA), PWA (manifest, service worker cache v3, 4 ícones), servidor Node sem dependências e `render.yaml`. Testado localmente por curl: todas as rotas retornam os status/MIME esperados. Push conferido com `gh`. Não verificado: aparência/uso no navegador, instalação PWA, Click-to-Configure em uso real e deploy no Render.
