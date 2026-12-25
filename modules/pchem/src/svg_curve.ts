import type { KineticsResult } from './engine/thermo_kinetics';

/**
 * Render a crisp, responsive inline SVG concentration decay curve ([A] vs t)
 * marking half-life (t_1/2, [A]_0/2) and the solved state (t, [A]_t).
 */
export function renderKineticsDecaySvg(res: KineticsResult): string {
  const W = 340;
  const H = 164;
  const padL = 42;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const tMax = res.curvePoints[res.curvePoints.length - 1]?.t || 1;
  const cMax = Math.max(res.a0, 1e-9);

  const sx = (t: number) => padL + (Math.min(t, tMax) / tMax) * plotW;
  const sy = (c: number) => padT + (1 - Math.max(0, Math.min(c, cMax)) / cMax) * plotH;

  const pathD = res.curvePoints
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${sx(pt.t).toFixed(1)},${sy(pt.conc).toFixed(1)}`)
    .join(' ');

  const halfX = sx(res.halfLife);
  const halfY = sy(res.a0 / 2);
  const solvedX = sx(res.t);
  const solvedY = sy(res.at);

  const fmtAxis = (v: number) =>
    v >= 100 || (v > 0 && v < 0.01) ? v.toExponential(1) : Number(v.toPrecision(3)).toString();

  return `
    <div class="pc-svg-wrap">
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:190px" role="img" aria-label="Order ${res.order} reaction decay curve">
        <!-- Axes -->
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="${padL}" y1="${padT + plotH}" x2="${padL + plotW}" y2="${padT + plotH}" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <!-- Half-life guides -->
        ${res.halfLife <= tMax ? `
          <line x1="${padL}" y1="${halfY.toFixed(1)}" x2="${halfX.toFixed(1)}" y2="${halfY.toFixed(1)}" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <line x1="${halfX.toFixed(1)}" y1="${halfY.toFixed(1)}" x2="${halfX.toFixed(1)}" y2="${padT + plotH}" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <circle cx="${halfX.toFixed(1)}" cy="${halfY.toFixed(1)}" r="3.2" fill="#D99B38" />
          <text x="${Math.min(halfX + 5, W - 64).toFixed(1)}" y="${Math.max(halfY - 5, 14).toFixed(1)}" fill="#D99B38" font-size="9.5" font-family="IBM Plex Mono, monospace">t½=${fmtAxis(res.halfLife)}${res.timeUnit}</text>
        ` : ''}
        <!-- Decay curve -->
        <path d="${pathD}" fill="none" stroke="#34C38F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Solved point -->
        <circle cx="${solvedX.toFixed(1)}" cy="${solvedY.toFixed(1)}" r="4" fill="#EDEFF3" stroke="#121417" stroke-width="1.4" />
        <!-- Axis Labels -->
        <text x="${padL - 5}" y="${padT + 4}" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${fmtAxis(cMax)}</text>
        <text x="${padL - 5}" y="${padT + plotH}" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">0</text>
        <text x="${padL}" y="${H - 8}" text-anchor="start" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">0 ${res.timeUnit}</text>
        <text x="${padL + plotW}" y="${H - 8}" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${fmtAxis(tMax)} ${res.timeUnit}</text>
        <text x="${padL + plotW / 2}" y="${H - 8}" text-anchor="middle" fill="#9DA4B0" font-size="9.5" font-family="IBM Plex Sans, sans-serif">Time (${res.timeUnit}) · [A] (M)</text>
      </svg>
    </div>
  `;
}
