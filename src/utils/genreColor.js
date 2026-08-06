// Deterministic, muted spine colors keyed by genre so the shelf reads like
// a real color-coded catalog rather than random noise.
const PALETTE = [
  '#3B6E52', // forest
  '#B8802E', // ochre
  '#2B3A55', // indigo
  '#A6423A', // rose
  '#5B7A8C', // slate blue
  '#7A5C3E', // walnut
  '#6E5B8C', // plum
  '#4C7A6E', // teal
]

export function genreColor(genre) {
  if (!genre) return PALETTE[0]
  let hash = 0
  for (let i = 0; i < genre.length; i++) {
    hash = (hash * 31 + genre.charCodeAt(i)) >>> 0
  }
  return PALETTE[hash % PALETTE.length]
}
