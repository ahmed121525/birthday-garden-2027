import assert from 'node:assert/strict';
import { ordinaryTiles } from '../src/data/ordinaryTiles.js';
import { specialTile } from '../src/data/specialTile.js';
import { desktopLayout, mobileLayout } from '../src/lib/layout.js';
import { getCurrentTileIndex, getKolkataClock, isSpecialTileVisible } from '../src/lib/clock.js';

assert.equal(ordinaryTiles.length, 15, 'There must be fifteen ordinary tiles.');
assert.equal(new Set(ordinaryTiles.map(({ id }) => id)).size, 15, 'Ordinary tile IDs must be unique.');
assert.equal(new Set(ordinaryTiles.map(({ flower }) => flower)).size, 15, 'Each ordinary tile must have its own flower glyph.');
assert.equal(new Set(ordinaryTiles.map(({ color }) => color)).size, 15, 'Each ordinary tile must have its own colour.');
assert.ok(ordinaryTiles.every(({ loadingLines }) => loadingLines.length === 2), 'Each ordinary tile needs two loading lines.');
assert.ok(specialTile.password, 'The special-day virtue/password must be set.');
assert.ok(!ordinaryTiles.some(({ flower }) => flower === specialTile.flower), 'The special tile must have its own flower glyph.');
assert.equal(specialTile.incorrectMessages.length, 5, 'The special tile needs five editable response slots.');
assert.ok(specialTile.loadingLines.length === 2, 'The special tile needs two loading lines.');

for (const [index, tile] of ordinaryTiles.entries()) {
  const expectedDate = new Date(Date.UTC(2026, 11, 31 + index)).toISOString().slice(0, 10);
  assert.equal(tile.releaseDate, expectedDate, `Unexpected release date for ${tile.id}.`);
  assert.equal(tile.label, `${15 - index} ${15 - index === 1 ? 'day' : 'days'} to go`);
}

for (const layout of [desktopLayout, mobileLayout]) {
  assert.equal(layout.points.length, 15, 'Each responsive layout must position all fifteen tiles.');
  assert.ok(layout.points.every(({ x, y }) => x >= 0 && x <= layout.width && y >= 0 && y <= layout.height));
  assert.ok(layout.special.x >= 0 && layout.special.x <= layout.width);
  assert.ok(layout.special.y >= 0 && layout.special.y <= layout.height);
}

const clockAt = (iso) => getKolkataClock(new Date(iso));
assert.equal(getCurrentTileIndex(clockAt('2026-12-30T18:29:00Z')), -1);
assert.equal(getCurrentTileIndex(clockAt('2026-12-30T18:30:00Z')), 0);
assert.equal(getCurrentTileIndex(clockAt('2026-12-31T18:30:00Z')), 1);
assert.equal(getCurrentTileIndex(clockAt('2027-01-14T18:29:00Z')), 14);
assert.equal(isSpecialTileVisible(clockAt('2027-01-14T18:19:00Z')), false);
assert.equal(isSpecialTileVisible(clockAt('2027-01-14T18:20:00Z')), true);
assert.equal(isSpecialTileVisible(clockAt('2027-01-14T18:30:00Z')), true);

console.log('Content, layout, uniqueness, and Kolkata-time schedule checks passed.');
