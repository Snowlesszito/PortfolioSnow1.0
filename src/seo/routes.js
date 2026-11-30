/**
 * SEO por rota — fonte única de títulos, descrições, canonical e JSON-LD.
 *
 * Usado em dois lugares:
 *  - scripts/prerender.mjs  → escreve o <head> de cada página no build
 *  - src/seo/useRouteSeo.js → atualiza o <head> ao navegar no site (SPA)
 *
 * Só fatos reais do site/dono. Nada de notas, avaliações agregadas ou endereço.
 */

export const SITE = {
  url: 'https://snowlesszito.com',
  name: 'Snowless',
  locale: 'en_US',
  image: 'https://snowlesszito.com/og-preview.png',
  imageWidth: 1200,
  imageHeight: 630,
  twitter: '@Snowlesszito',
}

const PERSON_ID = `${SITE.url}/#person`
const WEBSITE_ID = `${SITE.url}/#website`

// Entidades compartilhadas (referenciadas por @id em todas as páginas)
const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Snowless',
  alternateName: 'Snowlesszito',
  url: `${SITE.url}/`,
  image: `${SITE.url}/site-assets/profile/avatar-216.webp`,
  jobTitle: 'Minecraft Thumbnail Artist and 3D Key Artist',
  description:
    'Snowless is a Minecraft artist who creates YouTube thumbnails, 3D renders and key art in Blender for content creators and Minecraft Marketplace developers.',
  knowsAbout: [
    'Minecraft YouTube thumbnails',
    'Minecraft 3D renders',
    'Blender',
    'Minecraft Marketplace key art',
    'Minecraft profile pictures',
  ],
  sameAs: [
    'https://x.com/Snowlesszito',
    'https://ytjobs.co/talent/profile/414383',
    'https://vgen.co/Snowlesszito',
  ],
}

const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${SITE.url}/`,
  name: 'Snowless',
  description: 'Portfolio of Snowless, Minecraft thumbnail artist and 3D key artist.',
  inLanguage: 'en',
  publisher: { '@id': PERSON_ID },
}

const SERVICES = [
  { name: 'Minecraft YouTube thumbnails', url: '/thumbnails' },
  { name: 'Minecraft key art for Marketplace add-ons, skin packs and maps', url: '/keyarts' },
  { name: 'Minecraft promotional art and banners', url: '/promotional' },
  { name: 'Minecraft profile pictures', url: '/profiles' },
]

function breadcrumb(name, path) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE.url}/` },
      { '@type': 'ListItem', position: 2, name, item: `${SITE.url}${path}` },
    ],
  }
}

function galleryPage({ path, name, description, about }) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      website,
      {
        '@type': 'CollectionPage',
        '@id': `${SITE.url}${path}#webpage`,
        url: `${SITE.url}${path}`,
        name,
        description,
        about,
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        author: { '@id': PERSON_ID },
        breadcrumb: breadcrumb(name, path),
      },
    ],
  }
}

export const ROUTES = [
  {
    path: '/',
    file: 'index.html',
    title: 'Snowless | Minecraft Thumbnail & Key Art Artist',
    description:
      'Minecraft thumbmaker and key artist with 3 years of experience: YouTube thumbnails, 3D renders and key art made in Blender by Snowless for YouTubers and Marketplace developers.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        { ...person, makesOffer: SERVICES.map(s => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: s.name, url: `${SITE.url}${s.url}`, provider: { '@id': PERSON_ID } },
        })) },
        website,
        {
          '@type': 'ProfilePage',
          '@id': `${SITE.url}/#webpage`,
          url: `${SITE.url}/`,
          name: 'Snowless | Minecraft Thumbnail & Key Art Artist',
          inLanguage: 'en',
          isPartOf: { '@id': WEBSITE_ID },
          mainEntity: { '@id': PERSON_ID },
        },
      ],
    },
  },
  {
    path: '/thumbnails',
    file: 'thumbnails.html',
    title: 'Minecraft YouTube Thumbnails Portfolio | Snowless',
    description:
      'Minecraft YouTube thumbnails with custom 3D renders, built to stand out and get clicks. Browse the thumbnail portfolio and commission one for your channel.',
    get jsonLd() {
      return galleryPage({ path: this.path, name: 'Minecraft YouTube Thumbnails', description: this.description, about: 'Minecraft YouTube thumbnails' })
    },
  },
  {
    path: '/keyarts',
    file: 'keyarts.html',
    title: 'Minecraft Marketplace Key Art Portfolio | Snowless',
    description:
      'Key art for Minecraft Marketplace add-ons, skin packs and maps, rendered in 3D. See the key art portfolio and commission art for your next release.',
    get jsonLd() {
      return galleryPage({ path: this.path, name: 'Minecraft Marketplace Key Art', description: this.description, about: 'Minecraft Marketplace key art' })
    },
  },
  {
    path: '/promotional',
    file: 'promotional.html',
    title: 'Minecraft Promotional Art & Banners | Snowless',
    description:
      'Minecraft promotional art and banners for launches, updates and special dates. Browse promotional work by Snowless.',
    get jsonLd() {
      return galleryPage({ path: this.path, name: 'Minecraft Promotional Art', description: this.description, about: 'Minecraft promotional art' })
    },
  },
  {
    path: '/profiles',
    file: 'profiles.html',
    title: 'Minecraft Profile Pictures & Avatars | Snowless',
    description:
      'Custom Minecraft profile pictures and avatars for YouTube, Discord and socials. Browse profile picture work by Snowless.',
    get jsonLd() {
      return galleryPage({ path: this.path, name: 'Minecraft Profile Pictures', description: this.description, about: 'Minecraft profile pictures' })
    },
  },
  {
    path: '/tos',
    file: 'tos.html',
    title: 'Commission Terms of Service | Snowless',
    description:
      'How commissions with Snowless work: references, drafts, up to 3 revisions, 2 to 7 business day delivery, usage rights and payment terms.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        person,
        website,
        {
          '@type': 'WebPage',
          '@id': `${SITE.url}/tos#webpage`,
          url: `${SITE.url}/tos`,
          name: 'Commission Terms of Service',
          inLanguage: 'en',
          isPartOf: { '@id': WEBSITE_ID },
          author: { '@id': PERSON_ID },
          breadcrumb: breadcrumb('Commission Terms of Service', '/tos'),
        },
      ],
    },
  },
]

// Páginas que não devem ser indexadas (404, admin). O admin nunca é listado.
export const NOINDEX = {
  title: 'Page not found | Snowless',
  description: 'This page does not exist.',
}

export function routeFor(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/'
  return ROUTES.find(r => r.path === clean) ?? null
}

export const canonicalOf = route => (route.path === '/' ? `${SITE.url}/` : `${SITE.url}${route.path}`)
