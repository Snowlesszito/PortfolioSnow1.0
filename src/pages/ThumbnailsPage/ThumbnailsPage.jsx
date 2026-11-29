import { useState, useEffect } from 'react'
import '../GalleryPage/GalleryPage.css'
import { loadGalleryItems, getStaticGalleryItems } from '../../services/gallery'
import SkeletonImage from '../../components/SkeletonImage/SkeletonImage'
import PageHeader from '../../components/PageHeader/PageHeader'
import GalleryCta from '../../components/GalleryCta/GalleryCta'
import { artAlt } from '../../seo/artAlt'

export default function ThumbnailsPage() {
  const tab = 'minecraft' // portfólio só de Minecraft
  const [selected, setSelected] = useState(null)
  const [items, setItems] = useState({
    minecraft: getStaticGalleryItems('thumbnails', 'minecraft'),
  })

  // carrega cada plataforma separadamente — sem mistura
  useEffect(() => {
    let active = true

    async function load(platform) {
      const loaded = await loadGalleryItems('thumbnails', platform)
      if (!active || !loaded.length) return
      setItems(prev => ({ ...prev, [platform]: loaded }))
    }

    load('minecraft')

    return () => { active = false }
  }, [])

  const works = items[tab] ?? []

  return (
    <div className="gallery-page">
      <PageHeader title="Thumbnails" subtitle="Thumbnails that get clicks." />

      <main className="gallery-main">
      <p className="gallery-intro">Minecraft YouTube thumbnails built around custom 3D renders: characters, poses and scenes composed so the idea reads instantly, even at the small size people see while scrolling.</p>
      <div className="gallery-grid" key={tab}>
        {works.map((w, i) => (
          <button
            type="button"
            key={w.id ?? i}
            className="gallery-item"
            style={{ animationDelay: `${Math.min(i, 12) * 0.04}s` }}
            onClick={() => setSelected(w)}
            aria-label={`Open in full size: ${artAlt('thumbnails', w, i)}`}
          >
            <SkeletonImage src={w.src ?? w.url} alt={artAlt('thumbnails', w, i)} draggable={false} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" />
          </button>
        ))}
      </div>
      <GalleryCta what="a thumbnail for your channel" />
      </main>

      {selected && (
        <div className="gallery-lightbox" onClick={() => setSelected(null)}>
          <div className="gallery-lightbox-content" onClick={e => e.stopPropagation()}>
            <img src={selected.src ?? selected.url} alt={artAlt('thumbnails', selected, works.indexOf(selected))} />
            <button type="button" className="gallery-lightbox-close" onClick={() => setSelected(null)} aria-label="Close">✕</button>
          </div>
        </div>
      )}
    </div>
  )
}
