import { SITE, canonicalOf } from './routes.js'

const esc = s => String(s)
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')

/** Tags de SEO do <head> de uma rota (string HTML). Usado no pré-render. */
export function headTagsFor(route, { noindex = false } = {}) {
  const url = route ? canonicalOf(route) : null
  const tags = [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}" />`,
    `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
  ]
  if (!noindex) {
    tags.push(
      `<link rel="canonical" href="${url}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:site_name" content="${esc(SITE.name)}" />`,
      `<meta property="og:locale" content="${SITE.locale}" />`,
      `<meta property="og:url" content="${url}" />`,
      `<meta property="og:title" content="${esc(route.title)}" />`,
      `<meta property="og:description" content="${esc(route.description)}" />`,
      `<meta property="og:image" content="${SITE.image}" />`,
      `<meta property="og:image:width" content="${SITE.imageWidth}" />`,
      `<meta property="og:image:height" content="${SITE.imageHeight}" />`,
      `<meta property="og:image:alt" content="Snowless, Minecraft thumbnail artist" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:site" content="${SITE.twitter}" />`,
      `<meta name="twitter:title" content="${esc(route.title)}" />`,
      `<meta name="twitter:description" content="${esc(route.description)}" />`,
      `<meta name="twitter:image" content="${SITE.image}" />`,
    )
    if (route.jsonLd) {
      // </script> dentro do JSON quebraria a página: escapa "<"
      const json = JSON.stringify(route.jsonLd).replace(/</g, '\\u003c')
      tags.push(`<script type="application/ld+json">${json}</script>`)
    }
  }
  return tags.join('\n    ')
}
