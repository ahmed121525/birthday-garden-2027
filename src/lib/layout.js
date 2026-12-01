export const desktopLayout = {
  width: 1000,
  height: 1050,
  points: [
    { x: 125, y: 100 },
    { x: 490, y: 85 },
    { x: 850, y: 125 },
    { x: 890, y: 300 },
    { x: 675, y: 260 },
    { x: 355, y: 275 },
    { x: 105, y: 375 },
    { x: 160, y: 620 },
    { x: 235, y: 485 },
    { x: 790, y: 495 },
    { x: 890, y: 710 },
  ],
  special: { x: 500, y: 525 },
};

export const mobileLayout = {
  width: 1000,
  height: 4020,
  points: [
    { x: 285, y: 170 },
    { x: 715, y: 500 },
    { x: 285, y: 830 },
    { x: 715, y: 1160 },
    { x: 285, y: 1490 },
    { x: 715, y: 2180 },
    { x: 285, y: 2510 },
    { x: 715, y: 2840 },
    { x: 285, y: 3170 },
    { x: 715, y: 3500 },
    { x: 285, y: 3830 },
  ],
  special: { x: 500, y: 1835 },
};

export function loopPath(from, to, seed = 0, bend = 68) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.max(1, Math.hypot(dx, dy));
  const normal = { x: -dy / distance, y: dx / distance };
  const direction = seed % 2 === 0 ? 1 : -1;
  const amplitude = bend + (seed % 4) * 13;
  const c1 = {
    x: from.x + dx * 0.32 + normal.x * amplitude * direction,
    y: from.y + dy * 0.32 + normal.y * amplitude * direction,
  };
  const c2 = {
    x: from.x + dx * 0.68 - normal.x * amplitude * direction,
    y: from.y + dy * 0.68 - normal.y * amplitude * direction,
  };
  return `M ${from.x} ${from.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${to.x} ${to.y}`;
}
