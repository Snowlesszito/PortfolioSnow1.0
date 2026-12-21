// Rolagem até as seções da Home usadas pelo menu do topo.
// 'top' = topo da Home (o foco vai para o início do hero, #content).

// interação da pessoa: para de corrigir a posição
const USER_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown']

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const targetOf = id => document.getElementById(id === 'top' ? 'content' : id)

// Rola até a seção e põe o foco nela (para o teclado continuar dali).
// Devolve false se a seção ainda não existe na página.
export function goToSection(id, { smooth = true } = {}) {
  const el = targetOf(id)
  if (!el) return false
  const behavior = smooth && !reduceMotion() ? 'smooth' : 'auto'
  if (id === 'top') window.scrollTo({ top: 0, left: 0, behavior })
  else el.scrollIntoView({ behavior, block: 'start' })
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
  return true
}

// Chegando na Home por /#secao (vindo de uma página interna): espera a seção
// existir (Reviews só aparece depois do Firestore) e corrige a posição enquanto
// as imagens e os dados acima dela mudam a altura. Para se a pessoa rolar.
export function followSection(id) {
  let found = false
  let stopped = false
  let resizeObs = null
  const timers = []

  const stop = () => {
    stopped = true
    timers.forEach(clearTimeout)
    resizeObs?.disconnect()
    USER_EVENTS.forEach(ev => window.removeEventListener(ev, stop))
  }

  const align = () => {
    const el = targetOf(id)
    if (!el || stopped) return
    if (id === 'top') window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    else el.scrollIntoView({ behavior: 'instant', block: 'start' })
  }

  const tryFind = () => {
    if (stopped) return
    if (goToSection(id, { smooth: false })) {
      found = true
      resizeObs = new ResizeObserver(align)
      resizeObs.observe(document.body)
      timers.push(setTimeout(stop, 2500))
    } else {
      timers.push(setTimeout(tryFind, 100))
    }
  }

  USER_EVENTS.forEach(ev => window.addEventListener(ev, stop, { passive: true }))
  tryFind()
  // seção que nunca aparece (ex.: sem reviews): desiste
  timers.push(setTimeout(() => { if (!found) stop() }, 6000))
  return stop
}
