const STORAGE_KEY = 'birthday-garden-2027:unlocked';

export function readUnlockedTiles(allowedIds = null) {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    const allowed = Array.isArray(allowedIds) ? new Set(allowedIds) : null;
    return parsed.filter((item) => typeof item === 'string' && (!allowed || allowed.has(item)));
  } catch {
    return [];
  }
}

export function rememberUnlockedTile(tileId, allowedIds = null) {
  const current = new Set(readUnlockedTiles(allowedIds));
  current.add(tileId);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...current]));
  } catch {
    // The experience still works for this session when storage is unavailable.
  }
  return [...current];
}

export function hasUnlockedTile(tileId) {
  return readUnlockedTiles().includes(tileId);
}
