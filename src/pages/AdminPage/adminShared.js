// Constantes usadas por mais de uma aba do painel.
// A chave 'promocional' é a categoria interna (Firestore/Storage): não renomear.

export const GALLERY_CATEGORIES = ['thumbnails', 'keyarts', 'promocional', 'profiles']
export const GALLERY_CATEGORY_LABELS = {
  thumbnails: 'Thumbnails',
  keyarts:    'Key Arts',
  promocional:'Promocionais',
  profiles:   'Profiles',
}
export const GALLERY_PLATFORMS = ['minecraft']

export const INITIAL_COMMISSIONS = {
  status:     'Open',
  fila:       [],
  wip:        [],
  prontos:    [],
  concluidos: [],
  clients:    [],
}
