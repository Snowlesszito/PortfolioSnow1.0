import '../GalleryPage/GalleryPage.css'
import { useState, useEffect } from 'react'
import { loadGalleryItems, getStaticGalleryItems } from '../../services/gallery'
import SkeletonImage from '../../components/SkeletonImage/SkeletonImage'
import PageHeader from '../../components/PageHeader/PageHeader'
import GalleryCta from '../../components/GalleryCta/GalleryCta'
import { artAlt } from '../../seo/artAlt'

export default function KeyArtsPage() {
  const tab = 'minecraft' // portfólio só de Minecraft
  const [selected, setSelected] = useState(null)
  const [items, setItems] = useState({
    minecraft: getStaticGalleryItems('keyarts', 'minecraft'),
  })

  useEffect(() => {
    let active = true
    async function load(platform) {
      const loaded = await loadGalleryItems('keyarts', platform)
      if (!active || !loaded.length) return
      setItems(prev => ({ ...prev, [platform]: loaded }))
    }
    load('minecraft')
    return () => { active = false }
  }, [])

  const works = items[tab] ?? []

  return (
    <div className="gallery-page">
      <PageHeader title="Key Arts" subtitle="Key art for add-ons, skin packs and maps." />

      <main className="gallery-main">
      <p className="gallery-intro">Key art for Minecraft Marketplace add-ons, skin packs and maps, rendered in 3D to show what your release is about at a glance on the store page.</p>
      <div className="gallery-grid" key={tab}>
        {works.map((w, i) => (
          <button
            type="button"
            key={w.id ?? i}
            className="gallery-item"
            style={{ animationDelay: `${Math.min(i, 12) * 0.04}s` }}
            onClick={() => setSelected(w)}
            aria-label={`Open in full size: ${artAlt('keyarts', w, i)}`}
          >
            <SkeletonImage src={w.src ?? w.url} alt={artAlt('keyarts', w, i)} draggable={false} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" />
          </button>
        ))}
      </div>
      <GalleryCta what="key art for your next release" />
      </main>

      {selected && (
        <div className="gallery-lightbox" onClick={() => setSelected(null)}>
          <div className="gallery-lightbox-content" onClick={e => e.stopPropagation()}>
            <img src={selected.src ?? selected.url} alt={artAlt('keyarts', selected, works.indexOf(selected))} />
            <button type="button" className="gallery-lightbox-close" onClick={() => setSelected(null)} aria-label="Close">✕</button>
          </div>
        </div>
      )}
    </div>
  )
}
