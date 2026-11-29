import { useEffect, useRef } from 'react'

/*
 * Arte em tela cheia nas galerias (Thumbnails, Key Arts, Promotional, Profiles).
 * O visual continua no GalleryPage.css (.gallery-lightbox*). Aqui fica o teclado:
 * ao abrir, o foco vai para o "Fechar"; Esc fecha; o Tab não sai da janela;
 * ao fechar, o foco volta para o card que abriu a arte.
 */
export default function GalleryLightbox({ src, alt, onClose }) {
  const closeRef = useRef(null)
  // a página passa uma função nova a cada render: guarda a última num ref
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose })

  useEffect(() => {
    const opener = document.activeElement
    closeRef.current?.focus()

    const onKey = e => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
      } else if (e.key === 'Tab') {
        // só há um controle na janela: o foco fica nele
        e.preventDefault()
        closeRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('keydown', onKey)
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])

  return (
    <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={onClose}>
      <div className="gallery-lightbox-content" onClick={e => e.stopPropagation()}>
        <img src={src} alt={alt} />
        <button ref={closeRef} type="button" className="gallery-lightbox-close" onClick={onClose} aria-label="Close">✕</button>
      </div>
    </div>
  )
}
