import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { NOINDEX, canonicalOf, routeFor } from './routes.js'

function setMeta(selector, attr, value) {
  let el = document.head.querySelector(selector)
  if (!el) return
  el.setAttribute(attr, value)
}

/**
 * Mantém título, descrição, canonical e og:url certos ao navegar sem recarregar.
 * O HTML de cada rota já sai do build com o <head> completo (prerender);
 * aqui só sincronizamos quando a rota muda dentro do app.
 */
export default function useRouteSeo() {
  const { pathname } = useLocation()

  useEffect(() => {
    const route = routeFor(decodeURIComponent(pathname))
    const isAdmin = pathname.includes('bagun')
    const title = route ? route.title : isAdmin ? 'Admin | Snowless' : NOINDEX.title
    const description = route ? route.description : NOINDEX.description

    document.title = title
    setMeta('meta[name="description"]', 'content', description)
    setMeta('meta[name="robots"]', 'content', route ? 'index, follow, max-image-preview:large' : isAdmin ? 'noindex, nofollow' : 'noindex, follow')
    if (route) {
      const url = canonicalOf(route)
      setMeta('link[rel="canonical"]', 'href', url)
      setMeta('meta[property="og:url"]', 'content', url)
      setMeta('meta[property="og:title"]', 'content', title)
      setMeta('meta[property="og:description"]', 'content', description)
      setMeta('meta[name="twitter:title"]', 'content', title)
      setMeta('meta[name="twitter:description"]', 'content', description)
    }
  }, [pathname])
}
