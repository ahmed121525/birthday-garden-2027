export const TIME_ZONE = 'Asia/Kolkata';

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
  if (clock.dateKey < '2026-12-31') return -1;
  if (clock.dateKey > '2027-01-14') return 14;
  if (clock.dateKey === '2026-12-31') return 0;

  const start = Date.UTC(2027, 0, 1);
  const current = Date.UTC(clock.year, clock.month - 1, clock.day);
  return Math.min(14, 1 + Math.floor((current - start) / 86_400_000));
}

export function isSpecialTileVisible(clock) {
  if (clock.dateKey > '2027-01-14') return true;
  if (clock.dateKey < '2027-01-14') return false;
  return clock.hour > 23 || (clock.hour === 23 && clock.minute >= 50);
}

export function getTileAvailability(tile, clock, previewAll = false) {
  return previewAll || clock.dateKey >= tile.releaseDate;
}
