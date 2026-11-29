import { useEffect, useRef, useState } from 'react'

/*
 * Imagem com skeleton: enquanto a imagem não carrega, o espaço dela mostra
 * o bloco de skeleton (classe .skeleton, em App.css). Use no lugar de <img>
 * quando o pai já define o tamanho (ex.: um card com aspect-ratio).
 * Regra do site: nada de rodinha de loading, sempre skeleton.
 */
export default function SkeletonImage({ className = '', onLoad, onError, ...imgProps }) {
  const [loaded, setLoaded] = useState(false)
  const imgRef = useRef(null)

  // imagem já em cache pode terminar antes do onLoad ser ligado
  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) setLoaded(true)
  }, [])

  return (
    <span className={`skel-img ${loaded ? 'is-loaded' : 'skeleton'} ${className}`.trim()}>
      <img
        ref={imgRef}
        {...imgProps}
        onLoad={e => { setLoaded(true); onLoad?.(e) }}
        onError={e => { setLoaded(true); onError?.(e) }}
      />
    </span>
  )
}
