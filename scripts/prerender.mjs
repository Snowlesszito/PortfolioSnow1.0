/**
 * Pré-renderização para SEO (roda depois do `vite build`).
 *
 * Por quê: no GitHub Pages, rotas como /thumbnails não existem como arquivo,
 * então o servidor respondia HTTP 404 (e o 404.html redirecionava por JS).
 * Buscadores tratam isso como página inexistente. Aqui geramos um HTML real
 * por rota, com o conteúdo já renderizado e o <head> certo:
 *
 *   dist/index.html        → https://snowlesszito.com/
 *   dist/thumbnails.html   → https://snowlesszito.com/thumbnails (servido com 200)
 *   ...
 *   dist/sitemap.xml       → gerado das mesmas rotas
 *
 * No navegador o React monta o app por cima (createRoot), sem mudar o visual.
 * Rotas desconhecidas e o admin continuam passando pelo public/404.html.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const templatePath = path.join(dist, 'index.html')

if (!fs.existsSync(templatePath)) {
  console.error('prerender: dist/index.html não existe. Rode `vite build` antes.')
  process.exit(1)
}

const template = fs.readFileSync(templatePath, 'utf8')
const SEO_BLOCK = /<!--seo:start[\s\S]*?<!--seo:end-->/
if (!SEO_BLOCK.test(template)) {
  console.error('prerender: marcadores <!--seo:start--> / <!--seo:end--> não encontrados no index.html.')
  process.exit(1)
}

const vite = await createServer({
  root,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false },
})

let failed = false
try {
  const { render } = await vite.ssrLoadModule('/src/entry-server.jsx')
  const { ROUTES, SITE, canonicalOf } = await vite.ssrLoadModule('/src/seo/routes.js')
  const { headTagsFor } = await vite.ssrLoadModule('/src/seo/head.js')

  for (const route of ROUTES) {
    const appHtml = render(route.path)
    if (!appHtml || appHtml.length < 200) throw new Error(`render vazio para ${route.path}`)

    const html = template
      .replace(SEO_BLOCK, `<!--seo:start-->\n    ${headTagsFor(route)}\n    <!--seo:end-->`)
      .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)

    fs.writeFileSync(path.join(dist, route.file), html)
    console.log(`prerender: ${route.path.padEnd(13)} → dist/${route.file} (${(html.length / 1024).toFixed(1)} KB)`)
  }

  // sitemap.xml: só URLs públicas e canônicas. Sem <lastmod> (não temos a
  // data real de modificação de cada página).
  const urls = ROUTES.map(r => `  <url>\n    <loc>${canonicalOf(r)}</loc>\n  </url>`).join('\n')
  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    `<!-- Public pages of ${SITE.url}. Plain-text overview: ${SITE.url}/llms.txt -->\n` +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    `${urls}\n</urlset>\n`
  fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap)
  console.log(`prerender: sitemap.xml com ${ROUTES.length} URLs`)
} catch (err) {
  failed = true
  console.error('prerender falhou:', err)
} finally {
  await vite.close()
}

process.exit(failed ? 1 : 0)
