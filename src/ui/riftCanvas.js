/**
 * Tactical Summoner's Rift Coordinate Visualizer (0..15000 GRID Bounds)
 * Pure HTML5 Canvas geometric telemetry — zero Riot game map artwork or copyrighted assets.
 */

import { PATH_TEMPLATES, RIFT_BOUNDS } from '../data/syntheticDataset.js';

function mapCoord(x, y, size, pad) {
  const inner = size - pad * 2;
  const nx = (x - RIFT_BOUNDS.minX) / (RIFT_BOUNDS.maxX - RIFT_BOUNDS.minX);
  const ny = (y - RIFT_BOUNDS.minY) / (RIFT_BOUNDS.maxY - RIFT_BOUNDS.minY);
  return {
    cx: pad + nx * inner,
    cy: pad + (1 - ny) * inner
  };
}

export function renderRiftMap(canvas, {
  pathDistribution = [],
  objectivePoints = [],
  sideView = 'BLUE',
  teamName = 'Opponent'
}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const cssSize = 420;
  canvas.width = cssSize * dpr;
  canvas.height = cssSize * dpr;
  canvas.style.width = `${cssSize}px`;
  canvas.style.height = `${cssSize}px`;
  ctx.scale(dpr, dpr);

  const pad = 26;
  const size = cssSize;

  // Background plate
  ctx.fillStyle = '#0C1118';
  ctx.fillRect(0, 0, size, size);

  // Coordinate grid (every 3000 GRID units)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  for (let v = 0; v <= 15000; v += 3000) {
    const p1 = mapCoord(v, 0, size, pad);
    const p2 = mapCoord(v, 15000, size, pad);
    ctx.beginPath();
    ctx.moveTo(p1.cx, p1.cy);
    ctx.lineTo(p2.cx, p2.cy);
    ctx.stroke();

    const q1 = mapCoord(0, v, size, pad);
    const q2 = mapCoord(15000, v, size, pad);
    ctx.beginPath();
    ctx.moveTo(q1.cx, q1.cy);
    ctx.lineTo(q2.cx, q2.cy);
    ctx.stroke();
  }

  // Outer playable frame
  ctx.strokeStyle = '#2B3A4E';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, pad, size - pad * 2, size - pad * 2);

  // Abstract lane corridors (Top, Mid, Bot)
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.14)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const bBase = mapCoord(1200, 1200, size, pad);
  const topCorner = mapCoord(1400, 13600, size, pad);
  const rBase = mapCoord(13800, 13800, size, pad);
  const botCorner = mapCoord(13600, 1400, size, pad);

  ctx.beginPath();
  ctx.moveTo(bBase.cx, bBase.cy);
  ctx.lineTo(topCorner.cx, topCorner.cy);
  ctx.lineTo(rBase.cx, rBase.cy);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(bBase.cx, bBase.cy);
  ctx.lineTo(botCorner.cx, botCorner.cy);
  ctx.lineTo(rBase.cx, rBase.cy);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(bBase.cx, bBase.cy);
  ctx.lineTo(rBase.cx, rBase.cy);
  ctx.stroke();

  // River diagonal
  const topRiver = mapCoord(2600, 12400, size, pad);
  const botRiver = mapCoord(12400, 2600, size, pad);
  ctx.strokeStyle = 'rgba(98, 137, 170, 0.18)';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(topRiver.cx, topRiver.cy);
  ctx.lineTo(botRiver.cx, botRiver.cy);
  ctx.stroke();

  // Objective Pits: Voidgrubs / Baron (4950, 10450) & Dragon (9866, 4414)
  const grubPit = mapCoord(4950, 10450, size, pad);
  const drakePit = mapCoord(9866, 4414, size, pad);

  const drawPit = (pt, label, sub) => {
    ctx.beginPath();
    ctx.arc(pt.cx, pt.cy, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#151E2B';
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, pt.cx, pt.cy - 20);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 9px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(sub, pt.cx, pt.cy + 27);
  };

  drawPit(grubPit, 'GRUBS / HERALD', '06:00');
  drawPit(drakePit, 'DRAGON PIT', '05:00');

  // Base markers
  const drawNexus = (pt, fill, label) => {
    ctx.beginPath();
    ctx.arc(pt.cx, pt.cy, 9, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 9px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, pt.cx, pt.cy + 3);
  };
  drawNexus(bBase, '#5A85A8', 'B');
  drawNexus(rBase, '#9E2A2B', 'R');

  // Weighted Jungle Pathing Density Ribbons
  const useRed = sideView === 'RED';
  const strokeColor = useRed ? 'rgba(158, 42, 43, ' : 'rgba(116, 156, 188, ';

  for (const item of pathDistribution) {
    if (!item.count || item.pct <= 0) continue;
    const tpl = PATH_TEMPLATES[item.id];
    if (!tpl) continue;
    const pts = (useRed ? tpl.redWaypoints : tpl.blueWaypoints).map(([x, y]) => mapCoord(x, y, size, pad));
    if (pts.length < 2) continue;

    const alpha = Math.min(0.95, 0.24 + (item.pct / 100) * 0.72);
    const width = Math.max(2, Math.min(9, 1.5 + (item.pct / 100) * 8));

    ctx.save();
    ctx.strokeStyle = `${strokeColor}${alpha.toFixed(2)})`;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0].cx, pts[0].cy);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].cx, pts[i].cy);
    }
    ctx.stroke();

    const end = pts[pts.length - 1];
    ctx.beginPath();
    ctx.arc(end.cx, end.cy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = useRed ? '#C45C5D' : '#8DB3D1';
    ctx.fill();

    if (item.pct >= 20) {
      const mid = pts[Math.floor(pts.length / 2)];
      const tag = `${item.pct}%`;
      ctx.font = '700 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      const tw = ctx.measureText(tag).width + 10;
      ctx.fillStyle = '#0B0F14';
      ctx.fillRect(mid.cx + 6, mid.cy - 9, tw, 16);
      ctx.strokeStyle = useRed ? '#C45C5D' : '#7FA7C7';
      ctx.lineWidth = 1;
      ctx.strokeRect(mid.cx + 6, mid.cy - 9, tw, 16);
      ctx.fillStyle = '#F8FAFC';
      ctx.textAlign = 'left';
      ctx.fillText(tag, mid.cx + 11, mid.cy + 3);
    }
    ctx.restore();
  }

  // Objective take markers (Grubs = square white-silver, Dragon = diamond/circle crisp white)
  objectivePoints.forEach((ev, idx) => {
    const jitterX = ((idx % 5) - 2) * 260;
    const jitterY = ((Math.floor(idx / 5) % 5) - 2) * 260;
    const p = mapCoord((ev.x || 7500) + jitterX, (ev.y || 7500) + jitterY, size, pad);
    if (ev.type === 'VOIDGRUB') {
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(p.cx - 3.5, p.cy - 3.5, 7, 7);
      ctx.strokeStyle = '#0C1118';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(p.cx - 3.5, p.cy - 3.5, 7, 7);
    } else {
      ctx.beginPath();
      ctx.arc(p.cx, p.cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.strokeStyle = '#0C1118';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  });

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`GRID RIFT BOUNDS [0..15000] · ${teamName} (${sideView} SIDE)`, pad, size - 8);
}
