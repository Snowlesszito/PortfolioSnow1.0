/**
 * Texto alternativo das artes do portfólio.
 *
 * Os itens da galeria têm `label` vindo do admin, que muitas vezes é só o
 * nome do arquivo ("T1.jpg", "Key2.jpg"). Isso não descreve nada. Quando o
 * label é um nome de arquivo, usamos a categoria + autor + número; quando é um
 * título de verdade (ex.: "Cobblemon Mystery Dungeon"), ele entra no texto.
 * Nada de inventar nomes de projetos.
 */
export const CATEGORY_ALT = {
  thumbnails: 'Minecraft YouTube thumbnail',
  keyarts: 'Minecraft Marketplace key art',
  promocional: 'Minecraft promotional art',
  profiles: 'Minecraft profile picture',
}

const looksLikeFile = label =>
  !label ||
  /\.(jpe?g|png|webp|gif|avif)$/i.test(label) ||
  /^[a-z_-]{0,4}\d+$/i.test(label) ||
  /^https?:/i.test(label)

export function artAlt(category, item, index) {
  const kind = CATEGORY_ALT[category] ?? 'Minecraft artwork'
  const label = String(item?.label ?? '').trim()
  return looksLikeFile(label)
    ? `${kind} by Snowless, #${index + 1}`
    : `${label}, ${kind.charAt(0).toLowerCase()}${kind.slice(1)} by Snowless`
}
