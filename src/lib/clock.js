export const TIME_ZONE = 'Asia/Kolkata';
export const COUNTDOWN_START_DATE = '2027-01-01';
export const LAST_ORDINARY_TILE_DATE = '2027-01-11';
export const BIRTHDAY_DATE = '2027-01-12';
export const ORDINARY_TILE_COUNT = 11;

const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export function getKolkataClock(date = new Date()) {
  const parts = Object.fromEntries(
    formatter.formatToParts(date).map(({ type, value }) => [type, value]),
  );
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
  };
}

export function getCurrentTileIndex(clock) {
  if (clock.dateKey < COUNTDOWN_START_DATE || clock.dateKey > LAST_ORDINARY_TILE_DATE) return -1;

  const start = Date.UTC(2027, 0, 1);
  const current = Date.UTC(clock.year, clock.month - 1, clock.day);
  return Math.min(ORDINARY_TILE_COUNT - 1, Math.floor((current - start) / 86_400_000));
}

export function isSpecialTileVisible(clock) {
  if (clock.dateKey > LAST_ORDINARY_TILE_DATE) return true;
  if (clock.dateKey < LAST_ORDINARY_TILE_DATE) return false;
  return clock.hour === 23 && clock.minute >= 50;
}

export function getTileAvailability(tile, clock, previewAll = false) {
  return previewAll || clock.dateKey >= tile.releaseDate;
}
