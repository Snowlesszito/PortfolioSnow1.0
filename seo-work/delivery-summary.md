# Entrega — SEO Snowless (2026-11-29)

**Status:** `implemented-locally` (validado no build de produção local). **Não publicado** — depende de commit/push na `main` (autorização do dono). Indexação/posições: `provider-outcome-pending` (só observável no Search Console depois da publicação).

## Arquivos criados

| Arquivo | Por quê |
|---|---|
| `src/seo/routes.js` | Fonte única de título, descrição, canonical e JSON-LD por página |
| `src/seo/head.js` | Gera as tags do `<head>` (build) |
| `src/seo/useRouteSeo.js` | Atualiza título/descrição/canonical ao navegar no site |
| `src/seo/artAlt.js` | Texto alternativo descritivo para as artes (sem inventar nomes) |
| `src/entry-server.jsx` | Renderiza o app para uma URL (usado só no build) |
| `scripts/prerender.mjs` | Gera `dist/<rota>.html` com conteúdo real + `sitemap.xml` |
| `src/firebase-private.js` | Login e Storage só para o admin (fora do pacote público) |
| `src/components/GalleryCta/*` | Chamada "como encomendar" no fim das galerias |
| `src/components/HowToCommission/*` | Seção "How to commission" na home (3 passos dos Termos) |
| `public/robots.txt`, `public/llms.txt` | Rastreamento liberado + sitemap; guia em texto para IAs |
| `public/favicon-{48,96,192,512}.png`, `public/apple-touch-icon.png` | Favicons em PNG |
| `public/site-assets/profile/avatar-{72,144,216}.webp` | Avatar leve (substitui o PNG de 2,6 MB no hero) |
| `.claude/launch.json` (config `vite-prod-preview`) | Testar o build de produção localmente |

## Arquivos modificados

| Arquivo | Mudança |
|---|---|
| `index.html` | Bloco de SEO marcado (`<!--seo:start/end-->`), favicons PNG, `theme-color` |
| `package.json` | `build` = `vite build && node scripts/prerender.mjs` |
| `src/main.jsx` | `/rota.html` → `/rota`; import duplicado removido |
| `src/App.jsx` | `useRouteSeo`; admin/login sob demanda (`React.lazy`); fundo aurora oculto removido |
| `src/App.css` | CSS do fundo aurora removido |
| `src/firebase.js` | Só Firestore (público) |
| `src/components/RequireAuth/RequireAuth.jsx`, `src/pages/AdminLoginPage/AdminLoginPage.jsx`, `src/pages/AdminPage/AdminPage.jsx` | Importam login/Storage de `firebase-private` |
| `src/pages/Home/Home.jsx` | Avatar WebP com `srcset`; bio com "thumbnail artist", "3D", "Blender"; seção How to commission |
| `src/components/CategoryShowcase/CategoryShowcase.jsx` | Subtítulo de Thumbnail; alt descritivo |
| `src/pages/{ThumbnailsPage,KeyArtsPage,PromocionalPage,ProfilePage}/*.jsx` | Texto de apoio, chamada final, alt descritivo, primeiras 4 imagens sem lazy |
| `src/pages/GalleryPage/GalleryPage.css` | Estilo do texto de apoio |
| `scripts/generate-og.mjs` | "+2" → "+3" anos na imagem de compartilhamento |

## Validação (local, build de produção)

| Verificação | Resultado |
|---|---|
| Build + pré-render | ✓ 6 páginas + sitemap |
| Título/descrição únicos (6/6) | ✓ |
| Canonical correto e HTTPS | ✓ |
| `noindex` acidental | nenhum (só admin e 404, de propósito) |
| JSON-LD válido (JSON) | ✓ 6/6 |
| Links internos quebrados | nenhum |
| Imagens sem `alt` | nenhuma |
| Texto no HTML entregue | home 482, galerias 65–84, termos 663 palavras (antes: só o skeleton) |
| JS inicial do visitante | 688 → 543 KB (212 → 170 KB gzip) |
| Avatar do hero | 2,6 MB → 1,6–7 KB |
| Console | sem erros (home, galerias, termos, login) |
| Desktop 1440 e celular 375 | ✓, sem rolagem lateral |

## Não verificado (depende de publicar)

- O GitHub Pages servir `/thumbnails` → `thumbnails.html` com **200** (comportamento documentado do Pages; confirmar com `curl -I` após o deploy).
- `robots.txt`, `sitemap.xml`, `llms.txt` acessíveis no domínio.
- Rich Results Test do Google nos dados estruturados.
- Core Web Vitals reais (PageSpeed Insights/CrUX).
