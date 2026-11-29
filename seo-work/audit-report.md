# Snowless — Auditoria de SEO (Fase 1, somente leitura)

- **Data:** 2026-11-29
- **Escopo:** repositório local (versão redesenhada, ainda não publicada) + site no ar `https://snowlesszito.com` (versão antiga).
- **Status:** auditoria concluída; **nada foi modificado**. Implementação aguardando aprovação.
- **Limitações:** sem acesso ao Google Search Console/Bing (sem dados de impressões, consultas ou indexação); sem Lighthouse de campo (CrUX). Medições de performance abaixo são de tamanho de arquivo/bundle, não de Core Web Vitals reais.

## Inventário

| Item | Situação |
|---|---|
| Stack | React 19 + Vite 8 (SPA), React Router, Firebase (Firestore/Auth/Storage), deploy GitHub Actions → `gh-pages`, domínio via `CNAME` |
| Páginas públicas | `/` (home), `/thumbnails`, `/keyarts`, `/promocional`, `/profiles`, `/tos` |
| Páginas privadas | `/bagunça-a7k9x` (admin), `/bagunça-a7k9x/login` |
| Roteamento | client-side; `public/404.html` redireciona qualquer rota para `/?p=...` |
| Metadados | só em `index.html` (iguais para todas as rotas) |
| robots.txt / sitemap.xml / llms.txt | **não existem** (404 no ar) |
| Dados estruturados | nenhum |
| Idioma | `<html lang="en">`, versão única em inglês |
| http / www | redirecionam 301 para `https://snowlesszito.com/` ✓ |

### Respostas HTTP no ar (verificado com curl)

| URL | Status |
|---|---|
| `/` | 200 |
| `/thumbnails`, `/keyarts`, `/promocional`, `/profiles`, `/tos` | **404** (serve o 404.html de redirecionamento) |
| `/robots.txt`, `/sitemap.xml`, `/llms.txt` | 404 |
| `/favicon.svg`, `/og-preview.png` | 200 |

## Achados

### CRÍTICO

| # | Problema | Evidência | Correção proposta |
|---|---|---|---|
| C1 | **Todas as páginas internas respondem HTTP 404** | curl acima. O GitHub Pages não tem a rota e entrega `404.html` com status 404; o redirecionamento por JS não muda o status. O Google trata como página inexistente e não indexa. | Gerar no build um HTML estático por rota (`dist/thumbnails.html` etc.). O GitHub Pages serve `/thumbnails` → `thumbnails.html` com **200**, sem redirecionamento. |
| C2 | **HTML inicial sem conteúdo** | O `<body>` entregue tem só o skeleton de carregamento; textos, títulos e links são montados por JavaScript. O Google renderiza JS (com atraso); a maioria dos rastreadores de IA e prévias sociais não renderiza. | Pré-renderizar cada rota no build com o próprio React (`renderToString` via Vite SSR, sem novas dependências). O React no navegador substitui pelo app interativo, sem mudar o visual. |
| C3 | **Site no ar está desatualizado** | O ar ainda tem Roblox no título/descrição e o layout antigo; todo o redesenho está só local. | Publicar (commit/push dispara o deploy) após a implementação, com sua autorização. |

### ALTO

| # | Problema | Correção proposta |
|---|---|---|
| H1 | Sem `robots.txt` | Criar liberando tudo, com `Sitemap:`; **não** listar o caminho do admin (isso o exporia). |
| H2 | Sem `sitemap.xml` | Criar com as 6 URLs públicas canônicas; `lastmod` só com datas reais. |
| H3 | Título `Snowless Gallery` genérico e igual em todas as rotas; descrição usa "thumbmaker" (termo de baixa busca); sem `<link rel="canonical">`; `og:url` igual em tudo | Título, descrição, canonical, OG e Twitter únicos por rota, focados na intenção de cada página. |
| H4 | Sem dados estruturados | JSON-LD: `WebSite` + `Person` (Snowless) + `ProfilePage` na home; `CollectionPage` nas galerias; `WebPage` nos termos. Sem avaliações/notas (reviews próprias não são elegíveis e não devem ser marcadas). |
| H5 | Avatar do hero: `Perfil-About.png` **2,6 MB, 3840×3840** (é um JPEG com extensão .png), exibido a 72 px, acima da dobra | Versões WebP 144 px/216 px (~10 KB). |
| H6 | JavaScript em um único pacote de **688 KB (212 KB gzip)**, com o painel admin, finanças, Firebase Auth e Storage carregados por qualquer visitante | Code-splitting: admin/login/finanças carregados só quando acessados (`React.lazy`). |
| H7 | Conteúdo não cobre os serviços do briefing: não cita **3D renders** nem **Blender**; não explica como encomendar; categorias têm só uma frase | Texto de serviço curto e real na home e em cada galeria; bloco "How to commission" (Discord → termos → prazo de 2–7 dias úteis e 3 revisões, já documentados no TOS). |
| H8 | `alt` das artes = nome do arquivo (`T1.jpg`, `Key2.jpg`); molduras das categorias com "Thumbnail example" | Alt descritivo por categoria (ex.: "Minecraft YouTube thumbnail by Snowless") e campo opcional de título/alt por arte no admin, sem inventar nomes de projetos. |

### MÉDIO

| # | Problema | Correção proposta |
|---|---|---|
| M1 | Fundo "aurora" fixo com 4 blobs animados com `filter: blur(80px)` em todas as páginas, mas coberto pelo conteúdo (custo de GPU/rolagem sem efeito visual) | Remover das páginas que o cobrem (todas hoje). |
| M2 | Imagens das galerias em hosts de terceiros (postimg, Firebase Storage), sem `width`/`height` nem `srcset` | Já usam `aspect-ratio` (sem CLS). Adicionar `decoding="async"` e prioridade correta; mover para WebP próprio é decisão futura (envolve o fluxo do admin). |
| M3 | Favicon só em SVG | Adicionar PNG 48/96/192 e `apple-touch-icon` (o Google exibe favicons ≥ 48 px de forma mais confiável). |
| M4 | Fonte do Google carregada por CSS bloqueante (2 famílias variáveis) | Manter, com `preconnect` (já existe) e `display=swap` (já existe); avaliar `preload` do CSS. Baixo risco. |
| M5 | Slug `/promocional` em português num site em inglês | Manter a URL (mudar exige redirecionamento que o GitHub Pages não faz com 301). Ajustar só título/texto para "Promotional art". |
| M6 | Imagem de compartilhamento (`og-preview.png`) mostra "+2 years" | Regenerar no deploy (o workflow já roda `generate-og`); conferir a origem do número de anos. |

### BAIXO

| # | Problema | Observação |
|---|---|---|
| L1 | 11 componentes antigos sem uso + assets pesados sem uso (`timelapse.mp4` 3 MB, PNGs de decoração) | Não são baixados pelos visitantes; limpeza opcional. |
| L2 | Contraste branco sobre azul (~2,5:1) | Decisão de design sua; mitigado com peso/tamanho/sombra. |
| L3 | Sem `theme-color` | Opcional. |
| L4 | Título do hero ("Where good ideas get crafted into covers.") não contém termos de busca | Normal para um título criativo; os termos entram no `<title>`, na meta description e no texto de apoio. |

### OK (sem ação)

- `lang="en"` correto; **hreflang não se aplica** (versão única em inglês).
- http→https e www→apex com 301.
- Hierarquia de títulos: um `h1` por página, seções em `h2`.
- Galerias navegáveis por teclado; links "See all" com rótulo descritivo.
- Admin não aparece em nenhum link público e responde 404 para robôs.

## Pesquisa de palavras-chave (a fazer na Fase 5)

Termos do briefing a validar por intenção: *minecraft thumbnail artist*, *minecraft thumbnail commissions*, *minecraft 3d artist*, *minecraft blender artist/renders*, *minecraft key art artist*, *minecraft artwork commissions*, *professional minecraft thumbnails*. Sem dados do Search Console, a priorização será por intenção (SERP datada) e encaixe com os serviços reais, não por volume estimado.

## Plano de implementação (proposto)

1. **Base técnica:** `robots.txt`, `sitemap.xml`, `llms.txt`, favicons PNG.
2. **Pré-renderização no build** (resolve C1 + C2): script `scripts/prerender.mjs` que usa o Vite SSR para gerar `dist/<rota>.html` com HTML real + `<head>` específico de cada rota. `npm run build` passa a rodar os dois passos; `404.html` continua para rotas desconhecidas.
3. **Metadados por rota + JSON-LD** (H3, H4), num único arquivo de configuração (`src/seo/routes.js`).
4. **Performance:** avatar em WebP (H5), code-splitting do admin (H6), remoção do fundo aurora oculto (M1).
5. **Conteúdo e palavras-chave:** pesquisa de intenção, textos de serviço, bloco "How to commission", alt das artes (H7, H8).
6. **Guia do Search Console** (arquivo de instruções).
7. **Validação final:** build, status das rotas, JSON-LD, links internos, desktop e mobile.

Riscos: (2) é a mudança mais delicada — componentes que acessam `window` durante a renderização quebrariam o pré-render; será testado rota por rota antes de publicar. Nenhuma mudança de DNS/Cloudflare/hospedagem.
