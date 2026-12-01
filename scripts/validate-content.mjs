import assert from 'node:assert/strict';
import { ordinaryTiles } from '../src/data/ordinaryTiles.js';
import { specialTile } from '../src/data/specialTile.js';
import { desktopLayout, mobileLayout } from '../src/lib/layout.js';
import {
  BIRTHDAY_DATE,
  COUNTDOWN_START_DATE,
  LAST_ORDINARY_TILE_DATE,
  ORDINARY_TILE_COUNT,
  getCurrentTileIndex,
  getKolkataClock,
  isSpecialTileVisible,
} from '../src/lib/clock.js';

assert.equal(ordinaryTiles.length, 11, 'There must be eleven ordinary tiles.');
assert.equal(ORDINARY_TILE_COUNT, ordinaryTiles.length, 'Clock and ordinary tile counts must agree.');
assert.equal(new Set(ordinaryTiles.map(({ id }) => id)).size, 11, 'Ordinary tile IDs must be unique.');
assert.equal(new Set(ordinaryTiles.map(({ flower }) => flower)).size, 11, 'Each ordinary tile must have its own flower glyph.');
assert.equal(new Set(ordinaryTiles.map(({ color }) => color)).size, 11, 'Each ordinary tile must have its own colour.');
assert.ok(ordinaryTiles.every(({ loadingLines }) => loadingLines.length === 2), 'Each ordinary tile needs two loading lines.');
assert.ok(specialTile.password, 'The special-day virtue/password must be set.');
assert.ok(!ordinaryTiles.some(({ flower }) => flower === specialTile.flower), 'The special tile must have its own flower glyph.');
assert.equal(specialTile.incorrectMessages.length, 5, 'The special tile needs five editable response slots.');
assert.equal(specialTile.loadingLines.length, 2, 'The special tile needs two loading lines.');
assert.equal(COUNTDOWN_START_DATE, '2027-01-01');
assert.equal(LAST_ORDINARY_TILE_DATE, '2027-01-11');
assert.equal(BIRTHDAY_DATE, '2027-01-12');

for (const [index, tile] of ordinaryTiles.entries()) {
  const expectedDate = new Date(Date.UTC(2027, 0, 1 + index)).toISOString().slice(0, 10);
  const days = 11 - index;
  assert.equal(tile.releaseDate, expectedDate, `Unexpected release date for ${tile.id}.`);
  assert.equal(tile.label, `${days} ${days === 1 ? 'day' : 'days'} to go`);
}

for (const layout of [desktopLayout, mobileLayout]) {
  assert.equal(layout.points.length, 11, 'Each responsive layout must position all eleven ordinary tiles.');
  assert.ok(layout.points.every(({ x, y }) => x >= 0 && x <= layout.width && y >= 0 && y <= layout.height));
  assert.ok(layout.special.x >= 0 && layout.special.x <= layout.width);
  assert.ok(layout.special.y >= 0 && layout.special.y <= layout.height);
}

const clockAt = (iso) => getKolkataClock(new Date(iso));
assert.equal(getCurrentTileIndex(clockAt('2026-12-31T18:29:00Z')), -1, 'Countdown must not begin before Jan 1 in Kolkata.');
assert.equal(getCurrentTileIndex(clockAt('2026-12-31T18:30:00Z')), 0, 'First tile unlocks at Jan 1 midnight in Kolkata.');
assert.equal(getCurrentTileIndex(clockAt('2027-01-01T18:30:00Z')), 1, 'Second tile unlocks at Jan 2 midnight in Kolkata.');
assert.equal(getCurrentTileIndex(clockAt('2027-01-11T18:29:00Z')), 10, 'Eleventh tile remains active through Jan 11 in Kolkata.');
assert.equal(getCurrentTileIndex(clockAt('2027-01-11T18:30:00Z')), -1, 'No ordinary tile unlocks on the birthday itself.');

assert.equal(isSpecialTileVisible(clockAt('2027-01-11T18:19:00Z')), false, 'Special tile stays hidden before 23:50 on Jan 11 Kolkata time.');
assert.equal(isSpecialTileVisible(clockAt('2027-01-11T18:20:00Z')), true, 'Special tile appears at 23:50 on Jan 11 Kolkata time.');
assert.equal(isSpecialTileVisible(clockAt('2027-01-11T18:30:00Z')), true, 'Special tile remains visible from the birthday onwards.');

console.log('11+1 content, layout, uniqueness, and Kolkata-time schedule checks passed.');
