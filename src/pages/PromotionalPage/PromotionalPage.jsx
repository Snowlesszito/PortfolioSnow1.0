import '../GalleryPage/GalleryPage.css'
import { useState, useEffect } from 'react'
import { loadGalleryItems, getStaticGalleryItems } from '../../services/gallery'
import SkeletonImage from '../../components/SkeletonImage/SkeletonImage'
import PageHeader from '../../components/PageHeader/PageHeader'
import GalleryCta from '../../components/GalleryCta/GalleryCta'
import { artAlt } from '../../seo/artAlt'

export default function PromotionalPage() {
  const tab = 'minecraft' // portfólio só de Minecraft
  const [selected, setSelected] = useState(null)
  const [items, setItems] = useState({
    minecraft: getStaticGalleryItems('promocional', 'minecraft'),
  })

  useEffect(() => {
    let active = true
    async function load(platform) {
      const loaded = await loadGalleryItems('promocional', platform)
      if (!active || !loaded.length) return
      setItems(prev => ({ ...prev, [platform]: loaded }))
    }
    load('minecraft')
    return () => { active = false }
  }, [])

  const works = items[tab] ?? []

  return (
    <div className="gallery-page">
      <PageHeader title="Promotional" subtitle="Banners and art for launches and special dates." />

      <main className="gallery-main">
      <p className="gallery-intro">Minecraft promotional art and banners for launches, updates, events and special dates, made to match the look of your channel or project.</p>
      <div className="gallery-grid" key={tab}>
        {works.map((w, i) => (
          <button
            type="button"
            key={w.id ?? i}
            className="gallery-item"
            style={{ animationDelay: `${Math.min(i, 12) * 0.04}s` }}
            onClick={() => setSelected(w)}
            aria-label={`Open in full size: ${artAlt('promocional', w, i)}`}
          >
            <SkeletonImage src={w.src ?? w.url} alt={artAlt('promocional', w, i)} draggable={false} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" />
          </button>
        ))}
      </div>
      <GalleryCta what="promotional art for your launch" />
      </main>

      {selected && (
        <div className="gallery-lightbox" onClick={() => setSelected(null)}>
          <div className="gallery-lightbox-content" onClick={e => e.stopPropagation()}>
            <img src={selected.src ?? selected.url} alt={artAlt('promocional', selected, works.indexOf(selected))} />
            <button type="button" className="gallery-lightbox-close" onClick={() => setSelected(null)} aria-label="Close">✕</button>
          </div>
        </div>
      )}
    </div>
  )
}
