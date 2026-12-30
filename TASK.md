# TASK: Estúdio do Cartão SUS — repositório PWA para Render
> Created: 2026-12-30 | Updated: 2026-12-30 20:31

## Goal
Transformar o arquivo único "Personalizador de Cartão do SUS (2).html" em um repositório completo, instalável como app web (PWA) e pronto para deploy no Render via GitHub.

## Plan
- [x] Ler o HTML original e identificar recursos externos (Tailwind CDN, jsPDF CDN, Google Fonts)
- [x] Criar estrutura do projeto (`public/`, `server.mjs`, `scripts/`, `render.yaml`)
- [x] Adicionar tags PWA, manifesto, service worker, ícones e botão "Instalar App"
- [x] Servidor Node estático sem dependências com `/healthz` e fallback SPA
- [x] Testar servidor local com curl
- [x] Criar repositório no GitHub e fazer push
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

## Unverified / Pending
- **Renderização no navegador e instalação PWA**: não testado em navegador (sem Chrome no ambiente). O app não foi aberto visualmente.
- **Service worker em uso real** (offline e cache de CDNs): não testado em navegador/dispositivo.
- **Deploy no Render**: pendente, feito pelo usuário.
- **Botão "Instalar App"**: só aparece quando o navegador dispara `beforeinstallprompt`; não observado em uso real.

## Errors & Fixes
| Error | Cause | Fix | Evidence |
|-------|-------|-----|----------|
| Só 2 de 4 ícones gerados e servidor não subiu | cadeia com `&` no fim rodou em background e foi cortada | rodar comando em foreground e usar processo em background separado | 4 ícones listados em `public/icons`; servidor respondeu 200 em `/healthz` |

## Current State
Repositório criado em https://github.com/wendziin/estudio-cartao-sus (público, branch `main`). Contém o app em `public/index.html`, PWA (manifest, service worker, 4 ícones), servidor Node sem dependências e `render.yaml`. Testado localmente por curl: todas as rotas retornam os status/MIME esperados. Push conferido com `gh`. Não verificado: aparência/uso no navegador, instalação PWA e deploy no Render.
