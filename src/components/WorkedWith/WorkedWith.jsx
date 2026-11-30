import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../../firebase'
import SkeletonImage from '../SkeletonImage/SkeletonImage'
import './WorkedWith.css'
import Reveal from '../Reveal/Reveal'

/*
 * "Worked with": canais do YouTube para quem o Snowless já fez thumbnails.
 * Os dados vêm do Firestore (channels/list, editado no admin); esta lista
 * fixa é só a reserva caso o Firestore não responda.
 */
const STATIC_CHANNELS = [
  { channelUrl: 'https://www.youtube.com/@cherryrar', subscribers: '5M', works: [
    { videoUrl: 'https://youtu.be/CKV9ypw_J0g' }, { videoUrl: 'https://youtu.be/XCPrZd1TIR0' },
  ] },
  { channelUrl: 'https://www.youtube.com/@Febatista', subscribers: '4.98M', works: [
    { videoUrl: 'https://youtu.be/f6G1Mag1px8' },
  ] },
  { channelUrl: 'https://www.youtube.com/@PACtariik', subscribers: '1.44M', works: [
    { videoUrl: 'https://youtu.be/5iecaGW8mVw' },
  ] },
  { channelUrl: 'https://www.youtube.com/@Himaru', subscribers: '1.07M', works: [{ label: 'A/B test' }] },
  { channelUrl: 'https://www.youtube.com/@LifeboatNetwork', subscribers: '123K', works: [
    { videoUrl: 'https://youtu.be/vmWKyq5U0-w' }, { videoUrl: 'https://youtu.be/7UIs_eVkqYA' },
    { videoUrl: 'https://youtu.be/_ZAEtDEkptg' }, { videoUrl: 'https://youtu.be/24d0-OElGY8' },
    { videoUrl: 'https://youtu.be/mlP0O-jaX5s' },
  ] },
  { channelUrl: 'https://www.youtube.com/@FerrazJogando', subscribers: '39.7K', works: [
    { videoUrl: 'https://youtu.be/qAwds24C_-I' }, { videoUrl: 'https://youtu.be/Y5dODL0QfwM' },
    { videoUrl: 'https://youtu.be/JciovbtYlA0' },
  ] },
]

const MAX_THUMBS = 3

function handleOf(url) {
  try {
    const parts = new URL(url).pathname.split('/').filter(Boolean)
    if (parts[0]?.startsWith('@')) return parts[0].slice(1)
    return parts[parts[0] === 'channel' || parts[0] === 'c' ? 1 : 0] ?? ''
  } catch {
    return ''
  }
}

function videoIdOf(url) {
  try {
    const u = new URL(url)
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1)
    return u.searchParams.get('v')
  } catch {
    return null
  }
}

// "5M" → 5000000, "39.7K" → 39700 (para ordenar do maior para o menor)
function subsToNumber(subs = '') {
  const m = String(subs).trim().match(/^([\d.,]+)\s*([KkMm]?)/)
  if (!m) return 0
  const n = parseFloat(m[1].replace(',', '.'))
  const mult = { k: 1e3, m: 1e6 }[m[2].toLowerCase()] ?? 1
  return n * mult
}

const sortBySubs = list => [...list].sort((a, b) => subsToNumber(b.subscribers) - subsToNumber(a.subscribers))

function Avatar({ channelUrl, name }) {
  const [failed, setFailed] = useState(false)
  const handle = handleOf(channelUrl)
  if (!handle || failed) {
    return <span className="ww-avatar ww-avatar--initial" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
  }
  return (
    <SkeletonImage
      className="ww-avatar"
      src={`https://unavatar.io/youtube/${handle}`}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}

function ChannelCard({ channel, index }) {
  const name = handleOf(channel.channelUrl) || 'Channel'
  const works = (channel.works ?? []).filter(w => w.videoUrl || w.label)
  const videos = works.filter(w => w.videoUrl && videoIdOf(w.videoUrl))
  const labels = works.filter(w => !w.videoUrl && w.label)
  const extra = videos.length - MAX_THUMBS

  return (
    <Reveal as="li" className="ww-card" delay={(index % 3) * 90}>
      <a className="ww-channel" href={channel.channelUrl} target="_blank" rel="noreferrer">
        <Avatar channelUrl={channel.channelUrl} name={name} />
        <span className="ww-channel-text">
          <span className="ww-name">{name}</span>
          {channel.subscribers && <span className="ww-subs">{channel.subscribers} subscribers</span>}
        </span>
      </a>

      {videos.length > 0 && (
        <ul className="ww-thumbs">
          {videos.slice(0, MAX_THUMBS).map((w, i) => (
            <li key={w.videoUrl}>
              <a href={w.videoUrl} target="_blank" rel="noreferrer" className="ww-thumb"
                aria-label={`Watch ${name} video ${i + 1} on YouTube`}>
                <SkeletonImage
                  src={`https://img.youtube.com/vi/${videoIdOf(w.videoUrl)}/mqdefault.jpg`}
                  alt={`Minecraft thumbnail for ${name}, by Snowless`}
                  loading="lazy"
                  draggable={false}
                />
              </a>
            </li>
          ))}
        </ul>
      )}

      {(extra > 0 || labels.length > 0) && (
        <p className="ww-more">
          {extra > 0 && <span>+{extra} more {extra === 1 ? 'video' : 'videos'}</span>}
          {labels.map(l => <span key={l.label} className="ww-tag">{l.label}</span>)}
        </p>
      )}
    </Reveal>
  )
}

export default function WorkedWith() {
  const [channels, setChannels] = useState(() => sortBySubs(STATIC_CHANNELS))

  useEffect(() => {
    let alive = true
    getDoc(doc(db, 'channels', 'list'))
      .then(snap => {
        const list = snap.exists() ? snap.data().channels : null
        if (alive && Array.isArray(list) && list.length) setChannels(sortBySubs(list))
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  return (
    <section className="ww-section" aria-labelledby="ww-title">
      <div className="ww-inner">
        <div className="ww-head">
          <Reveal as="h2" variant="text" id="ww-title">Worked with</Reveal>
          <Reveal as="p" delay={120}>YouTubers who trusted me with their thumbnails.</Reveal>
        </div>
        <ul className="ww-grid">
          {channels.map((c, i) => <ChannelCard key={c.channelUrl} channel={c} index={i} />)}
        </ul>
      </div>
    </section>
  )
}
