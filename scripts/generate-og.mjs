import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'
import { existsSync, readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dir = dirname(fileURLToPath(import.meta.url))
const root = join(__dir, '..')

const profilePath = join(root, 'public/site-assets/profile/Perfil-About.png')
// o arquivo pode ser JPEG mesmo com extensão .png: detecta pelo conteúdo
function toDataUri(path) {
  const buf = readFileSync(path)
  const mime = buf[0] === 0xff && buf[1] === 0xd8 ? 'image/jpeg' : 'image/png'
  return `data:${mime};base64,${buf.toString('base64')}`
}
const profileSrc = existsSync(profilePath) ? toDataUri(profilePath) : null

// Fontes do site: Bungee nos títulos (só peso 400) e Instrument Sans 400 e 700.
// Ficam em scripts/fonts/ para o OG sair idêntico ao site em qualquer máquina.
const bundledFonts = {
  display: join(__dir, 'fonts/bungee-400.ttf'),
  body: join(__dir, 'fonts/instrument-site-400.ttf'),
  bodyBold: join(__dir, 'fonts/instrument-site-700.ttf'),
}
const hasBundled = Object.values(bundledFonts).every(existsSync)

let fonts
if (hasBundled) {
  fonts = [
    { name: 'Bungee', data: readFileSync(bundledFonts.display), weight: 400, style: 'normal' },
    { name: 'Instrument Sans', data: readFileSync(bundledFonts.body), weight: 400, style: 'normal' },
    { name: 'Instrument Sans', data: readFileSync(bundledFonts.bodyBold), weight: 700, style: 'normal' },
  ]
} else {
  console.warn('Fontes do site não encontradas em scripts/fonts/; usando fontes do sistema (o OG vai sair com cara diferente do site).')
  const fontPaths = process.platform === 'win32'
    ? ['C:/Windows/Fonts/segoeui.ttf', 'C:/Windows/Fonts/segoeuib.ttf']
    : ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
  const [fontPath, fontBoldPath] = fontPaths
  if (!existsSync(fontPath) || !existsSync(fontBoldPath)) {
    throw new Error(`Open Graph fonts not found: ${fontPath}, ${fontBoldPath}`)
  }
  fonts = [
    { name: 'Bungee', data: readFileSync(fontBoldPath), weight: 400, style: 'normal' },
    { name: 'Instrument Sans', data: readFileSync(fontPath), weight: 400, style: 'normal' },
    { name: 'Instrument Sans', data: readFileSync(fontBoldPath), weight: 700, style: 'normal' },
  ]
}

// Try to read the About bio from the React component to keep OG in sync
let aboutBio = ''
try {
  const aboutSrc = readFileSync(join(root, 'src/components/About/About.jsx'), 'utf8')
  const m = aboutSrc.match(/<p className="about-bio">([\s\S]*?)<\/p>/)
  if (m) aboutBio = m[1].replace(/\s+/g, ' ').trim()
} catch (e) {
  // ignore, fall back to default below
}

let ogTagline = ''
if (aboutBio) {
  const aMatch = aboutBio.match(/A\s+([^\.]+)\./)
  if (aMatch) ogTagline = aMatch[1].trim().replace(/\s+with\s+\d+\+?\s+years?.*/i, '')
  else ogTagline = (aboutBio.split('.').map(s => s.trim()).find(s => /thumbmaker|keyartist|thumbnail|thumbnails/i.test(s)) || aboutBio.split('.')[0]).trim()
}
if (!ogTagline) ogTagline = 'Minecraft thumbmaker and keyartist'

function el(tag, props, ...children) {
  const p = { ...props }
  if (children.length) p.children = children.length === 1 ? children[0] : children.flat()
  return { type: tag, props: p }
}

// Paleta atual do site (src/App.css)
const CYAN = '#57ACC8'
const CYAN_TOP = '#5FB1CC'
const CYAN_BOTTOM = '#66B5CF'
const WHITE = '#FBFEFF'
const GOLD = '#F5B82E'
const GOLD_LIGHT = '#FFD25A'
const NAVY = '#0C2D42'
const TEXT_SECONDARY = '#24475E'

// Estilo clay do site (src/App.css): borda navy grossa, brilho branco por
// dentro no topo, sombreado por dentro embaixo e sombra macia por fora
const CLAY_BORDER = `3px solid ${NAVY}`
const CLAY_CARD = 'inset 0 5px 0 rgba(255,255,255,0.9), inset 0 -6px 0 rgba(12,45,66,0.08), 0 18px 36px -12px rgba(12,45,66,0.45)'

const stats = [
  { num: '+3',  label: 'YEARS OF\nEXPERIENCE' },
  { num: '+40', label: 'COMPLETED\nARTWORKS' },
  { num: '+13', label: 'SATISFIED\nCLIENTS' },
]

const envPath = join(root, '.env')
const envRaw = existsSync(envPath) ? readFileSync(envPath, 'utf8') : ''
const localEnv = Object.fromEntries(
  envRaw.split(/\r?\n/)
    .filter(line => line.trim() && !line.trim().startsWith('#'))
    .map(line => {
      const separator = line.indexOf('=')
      return separator < 0
        ? [line.trim(), '']
        : [line.slice(0, separator).trim(), line.slice(separator + 1).trim().replace(/^(['"])(.*)\1$/, '$2')]
    })
)
const apiKey = process.env.VITE_FIREBASE_API_KEY || localEnv.VITE_FIREBASE_API_KEY
const projectId = process.env.VITE_FIREBASE_PROJECT_ID || localEnv.VITE_FIREBASE_PROJECT_ID

if (process.env.GITHUB_ACTIONS === 'true' && (!apiKey || !projectId)) {
  throw new Error('Missing VITE_FIREBASE_API_KEY or VITE_FIREBASE_PROJECT_ID in GitHub Actions secrets')
}

if (apiKey && projectId) {
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/commissions/status?key=${encodeURIComponent(apiKey)}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Firestore request failed: ${response.status} ${response.statusText}`)
  }
  const { fields = {} } = await response.json()
  const completed = fields.concluidos?.arrayValue?.values
  const clients = fields.clients?.arrayValue?.values
  if (Array.isArray(completed)) stats[1].num = `+${completed.length}`
  if (Array.isArray(clients)) stats[2].num = `+${clients.length}`
} else {
  const snapshotPath = join(root, 'commissions-snapshot.json')
  if (existsSync(snapshotPath)) {
    const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8'))
    const completed = Array.isArray(snapshot.concluidos) ? snapshot.concluidos.length : (snapshot.concluded?.length || 0)
    const clients = Array.isArray(snapshot.clients) ? snapshot.clients.length : 0
    stats[1].num = `+${completed}`
    stats[2].num = `+${clients}`
  }
}

// paint dots como os quadradinhos que sobem no hero: borda navy, preenchimento dourado
function paintDot(left, top, size, fill, deg) {
  return el('div', {
    style: {
      position: 'absolute', left, top,
      width: size, height: size,
      background: fill,
      border: `2px solid ${NAVY}`,
      borderRadius: 4,
      transform: `rotate(${deg}deg)`,
    }
  })
}

const image = el('div', {
  style: {
    width: '100%', height: '100%',
    display: 'flex',
    background: `linear-gradient(180deg, ${CYAN_TOP} 0%, ${CYAN} 60%, ${CYAN_BOTTOM} 100%)`,
    fontFamily: 'Instrument Sans',
    position: 'relative',
  }
},
  // luz do céu no topo, igual ao hero
  el('div', {
    style: {
      position: 'absolute', inset: 0,
      background: 'radial-gradient(120% 80% at 70% 0%, rgba(251,254,255,0.18), rgba(251,254,255,0) 60%)',
    }
  }),

  // retoques amarelos
  paintDot(1098, 64, 30, GOLD, 12),
  paintDot(1152, 170, 16, GOLD_LIGHT, -8),
  paintDot(1148, 500, 20, GOLD_LIGHT, 20),
  paintDot(1082, 545, 12, GOLD, 45),
  paintDot(418, 572, 18, GOLD, -14),
  paintDot(452, 60, 14, GOLD_LIGHT, 30),

  el('div', {
    style: {
      position: 'relative',
      width: '100%', height: '100%',
      display: 'flex', alignItems: 'center',
      padding: '50px 56px',
      gap: '56px',
    }
  },
    // foto em moldura clay: cantos macios, borda navy grossa e sombra macia
    profileSrc ? el('img', {
      src: profileSrc,
      style: {
        width: 330, height: 330,
        border: `4px solid ${NAVY}`,
        borderRadius: 34,
        objectFit: 'cover',
        flexShrink: 0,
        boxShadow: '0 24px 44px -14px rgba(12,45,66,0.55)',
      }
    }) : el('div', {
      style: {
        width: 330, height: 330,
        border: `4px solid ${NAVY}`,
        borderRadius: 34,
        background: WHITE,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: NAVY, fontSize: 120, fontFamily: 'Bungee',
        flexShrink: 0,
        boxShadow: CLAY_CARD,
      }
    }, 'S'),

    el('div', { style: { display: 'flex', flexDirection: 'column', gap: 18, flex: 1 } },
      el('div', { style: { display: 'flex', alignItems: 'center', gap: 14 } },
        el('div', { style: { width: 18, height: 18, background: `linear-gradient(180deg, ${GOLD_LIGHT}, ${GOLD})`, border: `2px solid ${NAVY}`, borderRadius: 5 } }),
        el('div', { style: { fontSize: 20, fontWeight: 700, color: WHITE, letterSpacing: '0.14em', whiteSpace: 'nowrap', textShadow: '0 1px 2px rgba(12,45,66,0.35)' } },
          'MINECRAFT THUMBNAILS · KEY ART · 3D RENDERS'
        )
      ),

      el('div', { style: { fontSize: 104, fontFamily: 'Bungee', color: WHITE, lineHeight: 1, textShadow: '0 4px 0 rgba(12,45,66,0.28)', textTransform: 'uppercase' } },
        'Snowless'
      ),

      el('div', { style: { fontSize: 34, color: WHITE, lineHeight: 1.35, textShadow: '0 1px 2px rgba(12,45,66,0.3)' } },
        ogTagline
      ),

      el('div', { style: { display: 'flex', gap: 20, marginTop: 14 } },
        ...stats.map(s =>
          el('div', {
            style: {
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              padding: '18px 34px',
              background: WHITE,
              borderRadius: 22,
              border: CLAY_BORDER,
              boxShadow: CLAY_CARD,
            }
          },
            el('span', { style: { fontSize: 50, fontFamily: 'Bungee', color: NAVY, lineHeight: 1 } }, s.num),
            el('span', { style: { fontSize: 15, fontWeight: 700, color: TEXT_SECONDARY, letterSpacing: '0.12em', textAlign: 'center', marginTop: 9, whiteSpace: 'pre' } }, s.label)
          )
        )
      )
    )
  )
)

console.log('Gerando imagem...')
const svg = await satori(image, {
  width: 1200,
  height: 630,
  fonts,
})

const png = new Resvg(svg).render().asPng()
writeFileSync(join(root, 'public/og-preview.png'), png)
const indexPath = join(root, 'index.html')
const cacheVersion = `${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-1`
const indexHtml = readFileSync(indexPath, 'utf8')
// Accept the initial image URL with or without a cache-busting query.
const imageMetaPattern = /(<meta\s+(?:property="og:image"|name="twitter:image")\s+content="https:\/\/snowlesszito\.com\/og-preview\.png)(?:\?v=[^"]*)?(")/g
const imageMetaMatches = [...indexHtml.matchAll(imageMetaPattern)]
if (imageMetaMatches.length !== 2) {
  throw new Error(
    `Expected exactly 2 Open Graph/Twitter image URLs in index.html; found ${imageMetaMatches.length}`
  )
}
const updatedHtml = indexHtml.replace(
  imageMetaPattern,
  `$1?v=${cacheVersion}$2`
)
writeFileSync(indexPath, updatedHtml)
console.log('✓ public/og-preview.png gerado com sucesso!')
