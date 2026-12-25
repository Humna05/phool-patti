// Puzzle rules only: no drawing, so they can be tested on their own.
export const mirror = (cell, size) => cell - (cell % size) + (size - 1 - (cell % size))

export function random(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A piece fits when it looks like the mirror image of the tile opposite. The page passes a version that compares real pixels. */
export const sameById = (src, flip, cell, size) => (flip ? mirror(src, size) : src) === cell

/** Loosens one tile from each chosen pair, so its opposite number always stays fixed as the guide. */
export function makeLevel(seed, { pairs, size }, fits = sameById) {
  const rand = random(seed)
  const loose = pairs.map((cell) => (rand() < 0.5 ? cell : mirror(cell, size)))
  for (let tries = 0; tries < 500; tries++) {
    const order = [...loose]
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    const pieces = new Map(loose.map((cell, i) => [cell, { src: order[i], flip: rand() < 0.5 }]))
    if (loose.every((cell) => !fits(pieces.get(cell).src, pieces.get(cell).flip, cell, size))) return pieces
  }
  throw new Error('No shuffle found')
}

/** Fewest moves: one per piece turned the wrong way, plus the swaps needed to undo each loop of misplaced pieces. */
export function par(pieces, size) {
  const homeOf = (p) => (pieces.has(p.src) ? p.src : mirror(p.src, size))
  let moves = 0
  for (const p of pieces.values()) if (!sameById(p.src, p.flip, homeOf(p), size)) moves++
  const seen = new Set()
  for (const start of pieces.keys()) {
    let length = 0
    for (let c = start; !seen.has(c); c = homeOf(pieces.get(c))) {
      seen.add(c)
      length++
    }
    moves += Math.max(0, length - 1)
  }
  return moves
}

export const stars = (moves, best) => (moves <= best + 1 ? 3 : moves <= best * 1.5 ? 2 : 1)
