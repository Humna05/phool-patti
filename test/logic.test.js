import assert from 'node:assert/strict'
import { test } from 'node:test'
import { makeLevel, mirror, par, sameById, stars } from '../src/logic.js'
import { LEVELS } from '../src/art.js'

test('mirror flips columns and undoes itself', () => {
  assert.equal(mirror(0, 6), 5)
  assert.equal(mirror(8, 6), 9)
  for (let i = 0; i < 36; i++) assert.equal(mirror(mirror(i, 6), 6), i)
})
for (const level of LEVELS) test(`${level.name}, 500 shuffles: nothing starts solved, guides stay fixed, and par really solves it`, () => {
  const { size, pairs } = level
  assert.equal(new Set(pairs.map((c) => Math.min(c, mirror(c, size)))).size, pairs.length)
  for (let seed = 0; seed < 500; seed++) {
    const pieces = makeLevel(seed, level)
    assert.equal(pieces.size, pairs.length)
    for (const [cell, p] of pieces) {
      assert.ok(!pieces.has(mirror(cell, size)))
      assert.ok(!sameById(p.src, p.flip, cell, size))
    }
    const best = par(pieces, size)
    let moves = 0
    for (const cell of pieces.keys()) {
      const from = [...pieces].find(([, p]) => p.src === cell || mirror(p.src, size) === cell)[0]
      if (from !== cell) {
        const [a, b] = [pieces.get(cell), pieces.get(from)]
        pieces.set(cell, b).set(from, a)
        moves++
      }
      const p = pieces.get(cell)
      if (!sameById(p.src, p.flip, cell, size)) { p.flip = !p.flip; moves++ }
    }
    assert.equal(moves, best)
  }
})
test('stars', () => assert.deepEqual([stars(10, 10), stars(11, 10), stars(15, 10), stars(16, 10)], [3, 3, 2, 1]))
