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

export function renderTitrationCurveSvg(res: {
  points: Array<{ volumeMl: number; pH: number }>;
  equivalenceVolMl: number;
  equivalencePH: number;
  halfEquivalenceVolMl: number;
  estimatedPka: number | null;
}): string {
  const W = 340;
  const H = 172;
  const padL = 38;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const vMin = Math.min(...res.points.map((p) => p.volumeMl));
  const vMax = Math.max(...res.points.map((p) => p.volumeMl), vMin + 1);
  const sx = (v: number) => padL + ((v - vMin) / Math.max(1e-9, vMax - vMin)) * plotW;
  const sy = (ph: number) => padT + (1 - Math.max(0, Math.min(14, ph)) / 14) * plotH;

  const pathD = res.points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'}${sx(pt.volumeMl).toFixed(1)},${sy(pt.pH).toFixed(1)}`)
    .join(' ');
  const eqX = sx(res.equivalenceVolMl);
  const eqY = sy(res.equivalencePH);

  return `
    <div class="pc-svg-wrap">
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:196px" role="img" aria-label="Titration curve pH vs volume">
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="${padL}" y1="${padT + plotH}" x2="${padL + plotW}" y2="${padT + plotH}" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="${padL}" y1="${sy(7).toFixed(1)}" x2="${padL + plotW}" y2="${sy(7).toFixed(1)}" stroke="rgba(237,239,243,0.08)" stroke-width="1" stroke-dasharray="2,3" />
        <!-- Equivalence point crosshair -->
        <line x1="${eqX.toFixed(1)}" y1="${padT}" x2="${eqX.toFixed(1)}" y2="${padT + plotH}" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.75" />
        <path d="${pathD}" fill="none" stroke="#34C38F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        ${res.points.map((p) => `<circle cx="${sx(p.volumeMl).toFixed(1)}" cy="${sy(p.pH).toFixed(1)}" r="2.6" fill="#34C38F" />`).join('')}
        <circle cx="${eqX.toFixed(1)}" cy="${eqY.toFixed(1)}" r="4.2" fill="#D99B38" stroke="#121417" stroke-width="1.4" />
        <text x="${Math.min(eqX + 6, W - 90).toFixed(1)}" y="${Math.max(eqY - 6, 14).toFixed(1)}" fill="#D99B38" font-size="9.5" font-family="IBM Plex Mono, monospace">Veq=${res.equivalenceVolMl.toFixed(2)} mL</text>
        ${res.estimatedPka !== null ? `
          <circle cx="${sx(res.halfEquivalenceVolMl).toFixed(1)}" cy="${sy(res.estimatedPka).toFixed(1)}" r="3.4" fill="#EDEFF3" stroke="#121417" stroke-width="1.2" />
          <text x="${Math.max(padL + 4, sx(res.halfEquivalenceVolMl) - 36).toFixed(1)}" y="${Math.min(padT + plotH - 6, sy(res.estimatedPka) + 14).toFixed(1)}" fill="#EDEFF3" font-size="9" font-family="IBM Plex Mono, monospace">pKa≈${res.estimatedPka.toFixed(2)}</text>
        ` : ''}
        <text x="${padL - 5}" y="${padT + 4}" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">14</text>
        <text x="${padL - 5}" y="${sy(7).toFixed(1)}" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">7</text>
        <text x="${padL - 5}" y="${padT + plotH}" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">0</text>
        <text x="${padL}" y="${H - 8}" text-anchor="start" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${vMin.toFixed(1)}</text>
        <text x="${padL + plotW}" y="${H - 8}" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${vMax.toFixed(1)} mL</text>
        <text x="${padL + plotW / 2}" y="${H - 8}" text-anchor="middle" fill="#9DA4B0" font-size="9.5" font-family="IBM Plex Sans, sans-serif">Titrant Volume (mL) · pH</text>
      </svg>
    </div>
  `;
}

export function renderBeerLambertSvg(res: {
  standards: Array<{ conc: number; abs: number }>;
  slope: number;
  intercept: number;
  rSquared: number;
  unknownAbs: number | null;
  solvedUnknownConc: number | null;
}, concUnit = 'mM'): string {
  const W = 340;
  const H = 172;
  const padL = 42;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const allC = [...res.standards.map((s) => s.conc)];
  const allA = [...res.standards.map((s) => s.abs)];
  if (res.solvedUnknownConc !== null && res.unknownAbs !== null) {
    allC.push(res.solvedUnknownConc);
    allA.push(res.unknownAbs);
  }
  const cMax = Math.max(...allC, 1e-6) * 1.08;
  const aMax = Math.max(...allA, 0.1) * 1.12;
  const cMin = Math.min(0, ...allC);
  const aMin = Math.min(0, ...allA);

  const sx = (c: number) => padL + ((c - cMin) / Math.max(1e-9, cMax - cMin)) * plotW;
  const sy = (a: number) => padT + (1 - (a - aMin) / Math.max(1e-9, aMax - aMin)) * plotH;

  const x1 = cMin;
  const y1 = res.slope * x1 + res.intercept;
  const x2 = cMax;
  const y2 = res.slope * x2 + res.intercept;
  const fmt = (v: number) => (Math.abs(v) >= 100 || (Math.abs(v) > 0 && Math.abs(v) < 0.01) ? v.toExponential(1) : Number(v.toPrecision(3)).toString());

  return `
    <div class="pc-svg-wrap">
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-height:196px" role="img" aria-label="Beer-Lambert calibration curve">
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="${padL}" y1="${padT + plotH}" x2="${padL + plotW}" y2="${padT + plotH}" stroke="rgba(237,239,243,0.14)" stroke-width="1" />
        <line x1="${sx(x1).toFixed(1)}" y1="${sy(y1).toFixed(1)}" x2="${sx(x2).toFixed(1)}" y2="${sy(y2).toFixed(1)}" stroke="#34C38F" stroke-width="1.8" opacity="0.85" />
        ${res.standards.map((s) => `<circle cx="${sx(s.conc).toFixed(1)}" cy="${sy(s.abs).toFixed(1)}" r="3.4" fill="#34C38F" stroke="#121417" stroke-width="1" />`).join('')}
        ${res.solvedUnknownConc !== null && res.unknownAbs !== null ? `
          <line x1="${padL}" y1="${sy(res.unknownAbs).toFixed(1)}" x2="${sx(res.solvedUnknownConc).toFixed(1)}" y2="${sy(res.unknownAbs).toFixed(1)}" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <line x1="${sx(res.solvedUnknownConc).toFixed(1)}" y1="${sy(res.unknownAbs).toFixed(1)}" x2="${sx(res.solvedUnknownConc).toFixed(1)}" y2="${padT + plotH}" stroke="#D99B38" stroke-width="1" stroke-dasharray="3,3" opacity="0.7" />
          <circle cx="${sx(res.solvedUnknownConc).toFixed(1)}" cy="${sy(res.unknownAbs).toFixed(1)}" r="4.2" fill="#D99B38" stroke="#121417" stroke-width="1.4" />
        ` : ''}
        <text x="${padL + 6}" y="${padT + 10}" fill="#9DA4B0" font-size="9" font-family="IBM Plex Mono, monospace">R² = ${res.rSquared.toFixed(4)}</text>
        <text x="${padL - 5}" y="${padT + 4}" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${fmt(aMax)}</text>
        <text x="${padL - 5}" y="${padT + plotH}" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${fmt(aMin)}</text>
        <text x="${padL}" y="${H - 8}" text-anchor="start" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${fmt(cMin)}</text>
        <text x="${padL + plotW}" y="${H - 8}" text-anchor="end" fill="#757D8A" font-size="9" font-family="IBM Plex Mono, monospace">${fmt(cMax)} ${concUnit}</text>
        <text x="${padL + plotW / 2}" y="${H - 8}" text-anchor="middle" fill="#9DA4B0" font-size="9.5" font-family="IBM Plex Sans, sans-serif">Concentration (${concUnit}) · Abs</text>
      </svg>
    </div>
  `;
}
