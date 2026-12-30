# Estúdio do Cartão SUS

PWA instalável para personalizar o cartão do SUS: frente e verso, código de barras Code 128, folha A4 (1× até 4× cartões) e exportação em PNG/PDF.

## Recursos

- Personalização completa do cartão (CR80), com pré-visualização em escala.
- Exporta PNG da frente, do verso, os dois juntos, e PDF em folha A4 (1× a 4×).
- Salvar/importar projeto em JSON e cópia entre slots.
- Instalável como app (manifest + service worker) e funciona offline depois da primeira visita.
- Tema automático a partir da imagem de fundo.
- Sem backend próprio: dados ficam no navegador (localStorage/IndexedDB).

## Estrutura

```
public/
  index.html              App completo (HTML/CSS/JS)
  manifest.webmanifest    Manifesto do PWA
  sw.js                   Service worker (shell offline + cache de CDNs)
  icons/                  Ícones 192, 512, maskable e apple-touch-icon
server.mjs                Servidor estático Node sem dependências + /healthz
scripts/generate-icons.mjs  Gera os ícones PNG
render.yaml               Blueprint do Render
```

## Rodar local

Requisitos: Node.js 20+.

```bash
npm start
# abra http://localhost:3000
```

Porta configurável com `PORT=8080 npm start`.

## Deploy no Render

1. Suba o repositório no GitHub.
2. No Render: **New → Blueprint**, aponte para o repositório (usa o `render.yaml`).
   Ou **New → Web Service**:
   - Runtime: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Health Check Path: `/healthz`
3. Não há variáveis de ambiente obrigatórias.

O serviço já responde em HTTPS, o que é necessário para o service worker e a instalação do PWA.

## PWA

Depois de publicado, no Chrome/Android aparece a opção **Instalar app** (também há o botão no cabeçalho quando o navegador permite). No iPhone: **Compartilhar → Adicionar à Tela de Início**.

O app carrega Tailwind e jsPDF por CDN; o service worker guarda esses arquivos em cache na primeira visita para uso offline.

## Aviso

O cartão gerado é uma personalização visual. Não substitui documento oficial.

## Licença

MIT.
