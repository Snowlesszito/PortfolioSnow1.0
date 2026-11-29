import '../GalleryPage/GalleryPage.css'
import { useState, useEffect } from 'react'
import { loadGalleryItems, getStaticGalleryItems } from '../../services/gallery'
import SkeletonImage from '../../components/SkeletonImage/SkeletonImage'
import PageHeader from '../../components/PageHeader/PageHeader'
import GalleryCta from '../../components/GalleryCta/GalleryCta'
import GalleryLightbox from '../../components/GalleryLightbox/GalleryLightbox'
import { artAlt } from '../../seo/artAlt'

export default function ProfilePage() {
  const tab = 'minecraft' // portfólio só de Minecraft
  const [selected, setSelected] = useState(null)
  const [items, setItems] = useState({
    minecraft: getStaticGalleryItems('profiles', 'minecraft'),
  })

  useEffect(() => {
    let active = true
    async function load(platform) {
      const loaded = await loadGalleryItems('profiles', platform)
      if (!active || !loaded.length) return
      setItems(prev => ({ ...prev, [platform]: loaded }))
    }
    load('minecraft')
    return () => { active = false }
  }, [])

  const works = items[tab] ?? []

  return (
    <div className="gallery-page gallery-page--square">
      <PageHeader eyebrow="Minecraft" title="Profiles" subtitle="Avatars with personality." />

      <main className="gallery-main">
      <p className="gallery-intro">Custom Minecraft profile pictures, posed and lit in 3D, ready for YouTube, Discord and social media.</p>
      <div className="gallery-grid" key={tab}>
        {works.map((w, i) => (
          <button
            type="button"
            key={w.id ?? i}
            className="gallery-item"
            style={{ animationDelay: `${Math.min(i, 12) * 0.04}s` }}
            onClick={() => setSelected(w)}
            aria-label={`Open in full size: ${artAlt('profiles', w, i)}`}
          >
            <SkeletonImage src={w.src ?? w.url} alt={artAlt('profiles', w, i)} draggable={false} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" />
          </button>
        ))}
      </div>
      <GalleryCta what="a custom profile picture" current="/profiles" />
      </main>

      {selected && (
        <GalleryLightbox
          src={selected.src ?? selected.url}
          alt={artAlt('profiles', selected, works.indexOf(selected))}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}
