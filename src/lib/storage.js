const STORAGE_KEY = 'birthday-garden-2027:unlocked';

export function readUnlockedTiles() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function rememberUnlockedTile(tileId) {
  const current = new Set(readUnlockedTiles());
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
