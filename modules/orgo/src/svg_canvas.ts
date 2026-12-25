import type {
  ArrowElectronCount,
  CurvedArrowSpec,
  MechanismStep,
  OrgoAtom,
  OrgoBond,
  OrgoLonePair,
} from './schema';

interface Point {
  x: number;
  y: number;
}

function esc(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatChemicalLabelSvg(label: string): string {
  // Convert embedded digits after letters/closing parens (e.g. CH3, H2O, NH2) into clean SVG subscripts
  let out = '';
  let i = 0;
  while (i < label.length) {
    const ch = label[i];
    const prev = i > 0 ? label[i - 1] : '';
    if (ch >= '0' && ch <= '9' && /[A-Za-z)]/.test(prev)) {
      let digits = '';
      while (i < label.length && label[i] >= '0' && label[i] <= '9') {
        digits += label[i++];
      }
      out += `<tspan dy="3" font-size="76%">${esc(digits)}</tspan><tspan dy="-3">\u200B</tspan>`;
    } else {
      out += esc(ch);
      i++;
    }
  }
  return out;
}

function atomMap(step: MechanismStep): Map<string, OrgoAtom> {
  return new Map(step.atoms.map((a) => [a.id, a]));
}

export function getLonePairPoint(lp: OrgoLonePair, atoms: Map<string, OrgoAtom>): Point {
  const host = atoms.get(lp.atomId);
  if (!host) return { x: 0, y: 0 };
  const rad = (lp.angleDeg * Math.PI) / 180;
  const dist = 19;
  return {
    x: host.x + Math.cos(rad) * dist,
    y: host.y + Math.sin(rad) * dist,
  };
}

export function getNodePoint(step: MechanismStep, nodeId: string): Point | null {
  const atoms = atomMap(step);
  const atom = atoms.get(nodeId);
  if (atom) return { x: atom.x, y: atom.y };

  const lp = step.lonePairs.find((p) => p.id === nodeId);
  if (lp) return getLonePairPoint(lp, atoms);

  const bond = step.bonds.find((b) => b.id === nodeId);
  if (bond) {
    const a = atoms.get(bond.from);
    const b = atoms.get(bond.to);
    if (a && b) return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }
  return null;
}

export function describeNode(step: MechanismStep, nodeId: string): string {
  const atoms = atomMap(step);
  const lp = step.lonePairs.find((p) => p.id === nodeId);
  if (lp) {
    if (lp.label) return lp.label;
    const host = atoms.get(lp.atomId);
    return `lone pair on ${host?.label || host?.symbol || lp.atomId}`;
  }
  const bond = step.bonds.find((b) => b.id === nodeId);
  if (bond) {
    if (bond.label) return bond.label;
    const a = atoms.get(bond.from);
    const b = atoms.get(bond.to);
    const prefix = bond.order === 0 ? 'new bond' : 'bond';
    return `${prefix} ${a?.id || bond.from}–${b?.id || bond.to}`;
  }
  const atom = atoms.get(nodeId);
  if (atom) {
    const sym = atom.label || atom.symbol;
    const chg =
      atom.charge && atom.charge > 0
        ? '⁺'
        : atom.charge && atom.charge < 0
          ? '⁻'
          : '';
    return `${sym}${chg} (${atom.id})`;
  }
  return nodeId;
}

export function formatArrowLabel(
  step: MechanismStep,
  fromId: string,
  toId: string,
  electronCount: ArrowElectronCount
): string {
  const sym = electronCount === 1 ? '⇀' : '→';
  return `${describeNode(step, fromId)} ${sym} ${describeNode(step, toId)}`;
}

function chooseChargeOffset(
  atom: OrgoAtom,
  lonePairs: OrgoLonePair[],
  atoms: Map<string, OrgoAtom>
): Point {
  const hostLps = lonePairs
    .filter((lp) => lp.atomId === atom.id)
    .map((lp) => getLonePairPoint(lp, atoms));
  const candidates: Point[] = [
    { x: 13, y: -13 },
    { x: -13, y: -13 },
    { x: 13, y: 13 },
    { x: -13, y: 13 },
    { x: 0, y: -18 },
  ];
  for (const c of candidates) {
    const px = atom.x + c.x;
    const py = atom.y + c.y;
    const clear = hostLps.every((lp) => Math.hypot(px - lp.x, py - lp.y) >= 18);
    if (clear) return c;
  }
  return { x: -14, y: -14 };
}

function renderBondSvg(bond: OrgoBond, atoms: Map<string, OrgoAtom>, selectedId: string | null): string {
  const a = atoms.get(bond.from);
  const b = atoms.get(bond.to);
  if (!a || !b) return '';

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const isSel = selectedId === bond.id;

  // Dashed forming-bond guide: subtle hairline dash with clean center reticle (no stray charge-like blue orb)
  if (bond.order === 0 || bond.dashed) {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const guideStroke = isSel ? '#34C38F' : '#757D8A';
    return `
      <g>
        <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
          stroke="${guideStroke}" stroke-opacity="${isSel ? '0.9' : '0.55'}"
          stroke-width="${isSel ? '2' : '1.4'}" stroke-dasharray="4,4" />
        <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="${isSel ? '4.5' : '2.8'}"
          fill="${isSel ? 'rgba(52,195,143,0.22)' : '#101216'}"
          stroke="${guideStroke}" stroke-width="1.2" />
      </g>
    `;
  }

  // Solid wedge stereo bond
  if (bond.stereo === 'wedge') {
    const w = 4.6;
    const p1 = `${a.x.toFixed(1)},${a.y.toFixed(1)}`;
    const p2 = `${(b.x + nx * w).toFixed(1)},${(b.y + ny * w).toFixed(1)}`;
    const p3 = `${(b.x - nx * w).toFixed(1)},${(b.y - ny * w).toFixed(1)}`;
    return `<polygon points="${p1} ${p2} ${p3}" fill="${isSel ? '#34C38F' : '#B6BDC9'}" />`;
  }

  // Hashed dash stereo bond
  if (bond.stereo === 'dash') {
    const lines: string[] = [];
    for (let i = 1; i <= 5; i++) {
      const t = i / 6;
      const cx = a.x + dx * t;
      const cy = a.y + dy * t;
      const w = 1.4 + t * 3.8;
      lines.push(
        `<line x1="${(cx - nx * w).toFixed(1)}" y1="${(cy - ny * w).toFixed(1)}" x2="${(cx + nx * w).toFixed(1)}" y2="${(cy + ny * w).toFixed(1)}" stroke="${isSel ? '#34C38F' : '#B6BDC9'}" stroke-width="1.5" stroke-linecap="round" />`
      );
    }
    return `<g>${lines.join('')}</g>`;
  }

  const stroke = isSel ? '#34C38F' : '#B6BDC9';
  const sw = isSel ? 2.4 : 1.7;

  if (bond.order === 2) {
    const off = 2.9;
    return `
      <g>
        <line x1="${(a.x + nx * off).toFixed(1)}" y1="${(a.y + ny * off).toFixed(1)}" x2="${(b.x + nx * off).toFixed(1)}" y2="${(b.y + ny * off).toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" />
        <line x1="${(a.x - nx * off).toFixed(1)}" y1="${(a.y - ny * off).toFixed(1)}" x2="${(b.x - nx * off).toFixed(1)}" y2="${(b.y - ny * off).toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" />
      </g>
    `;
  }

  if (bond.order === 3) {
    const off = 3.8;
    return `
      <g>
        <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" />
        <line x1="${(a.x + nx * off).toFixed(1)}" y1="${(a.y + ny * off).toFixed(1)}" x2="${(b.x + nx * off).toFixed(1)}" y2="${(b.y + ny * off).toFixed(1)}" stroke="${stroke}" stroke-width="${(sw * 0.85).toFixed(2)}" stroke-linecap="round" />
        <line x1="${(a.x - nx * off).toFixed(1)}" y1="${(a.y - ny * off).toFixed(1)}" x2="${(b.x - nx * off).toFixed(1)}" y2="${(b.y - ny * off).toFixed(1)}" stroke="${stroke}" stroke-width="${(sw * 0.85).toFixed(2)}" stroke-linecap="round" />
      </g>
    `;
  }

  return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" />`;
}

function renderCurvedArrowSvg(
  step: MechanismStep,
  arrow: CurvedArrowSpec,
  index: number,
  animate: boolean
): string {
  const p1 = getNodePoint(step, arrow.fromId);
  const p2 = getNodePoint(step, arrow.toId);
  if (!p1 || !p2) return '';

  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.hypot(dx, dy) || 1;
  const padStart = 6;
  const padEnd = 10;
  const ux = dx / dist;
  const uy = dy / dist;
  const sx = p1.x + ux * padStart;
  const sy = p1.y + uy * padStart;
  const ex = p2.x - ux * padEnd;
  const ey = p2.y - uy * padEnd;

  const nx = -uy;
  const ny = ux;
  const curveSign = index % 2 === 0 ? -1 : 1;
  const arcMag = Math.min(42, Math.max(20, dist * 0.32));
  const cx = (sx + ex) / 2 + nx * arcMag * curveSign;
  const cy = (sy + ey) / 2 + ny * arcMag * curveSign;

  const color = arrow.electronCount === 1 ? '#D99B38' : '#34C38F';
  const markerId = arrow.electronCount === 1 ? 'orgo-arrow-1e' : 'orgo-arrow-2e';

  return `
    <path
      d="M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${cx.toFixed(1)},${cy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}"
      fill="none"
      stroke="${color}"
      stroke-width="2"
      stroke-linecap="round"
      marker-end="url(#${markerId})"
      class="${animate ? 'og-arrow-anim' : ''}"
    />
  `;
}

export interface RenderCanvasOptions {
  step: MechanismStep;
  arrows: CurvedArrowSpec[];
  selectedSourceId: string | null;
  interactive: boolean;
  animateArrows: boolean;
}

export function renderMechanismSvg(opts: RenderCanvasOptions): string {
  const { step, arrows, selectedSourceId, interactive, animateArrows } = opts;
  const atoms = atomMap(step);

  const bondsSvg = step.bonds
    .map((b) => renderBondSvg(b, atoms, selectedSourceId))
    .join('');

  const atomsSvg = step.atoms
    .map((atom) => {
      const displayText =
        atom.label ?? (atom.symbol !== 'C' || atom.showCarbon ? atom.symbol : '');
      const isSel = selectedSourceId === atom.id;
      const chargeStr =
        atom.charge === 1
          ? '+'
          : atom.charge === -1
            ? '−'
            : atom.charge && atom.charge > 1
              ? `${atom.charge}+`
              : atom.charge && atom.charge < -1
                ? `${Math.abs(atom.charge)}−`
                : '';

      const haloR = displayText.length > 2 ? 14 : displayText ? 11 : 4;
      const textFill =
        atom.symbol === 'O'
          ? '#E57373'
          : atom.symbol === 'N'
            ? '#7AB8F5'
            : atom.symbol === 'Br' || atom.symbol === 'I' || atom.symbol === 'Cl'
              ? '#D9A74A'
              : '#EDEFF3';

      const chargeOffset = chargeStr
        ? chooseChargeOffset(atom, step.lonePairs, atoms)
        : null;

      return `
        <g>
          ${
            displayText
              ? `<circle cx="${atom.x}" cy="${atom.y}" r="${haloR}" fill="#101216" stroke="${isSel ? '#34C38F' : 'none'}" stroke-width="1.4" />
                 <text x="${atom.x}" y="${atom.y + 4.2}" text-anchor="middle" fill="${textFill}" font-size="${displayText.length > 3 ? 10.5 : 12.5}" font-weight="500" font-family="IBM Plex Sans, system-ui, sans-serif">${formatChemicalLabelSvg(displayText)}</text>`
              : isSel
                ? `<circle cx="${atom.x}" cy="${atom.y}" r="5.5" fill="rgba(52,195,143,0.28)" stroke="#34C38F" stroke-width="1.4" />`
                : ''
          }
          ${
            chargeStr && chargeOffset
              ? `<g transform="translate(${atom.x + chargeOffset.x}, ${atom.y + chargeOffset.y})">
                   <circle r="6" fill="#101216" stroke="${atom.charge! > 0 ? '#E05A5F' : '#9DA4B0'}" stroke-width="1.1" />
                   <text y="3.3" text-anchor="middle" fill="${atom.charge! > 0 ? '#E05A5F' : '#EDEFF3'}" font-size="9.5" font-weight="500" font-family="IBM Plex Mono, monospace">${chargeStr}</text>
                 </g>`
              : ''
          }
          ${
            atom.radical
              ? `<circle cx="${atom.x + 12}" cy="${atom.y - 10}" r="2.6" fill="#D99B38" />`
              : ''
          }
        </g>
      `;
    })
    .join('');

  const lonePairsSvg = step.lonePairs
    .map((lp) => {
      const pt = getLonePairPoint(lp, atoms);
      const rad = ((lp.angleDeg + 90) * Math.PI) / 180;
      const sep = 3;
      const x1 = pt.x + Math.cos(rad) * sep;
      const y1 = pt.y + Math.sin(rad) * sep;
      const x2 = pt.x - Math.cos(rad) * sep;
      const y2 = pt.y - Math.sin(rad) * sep;
      const isSel = selectedSourceId === lp.id;
      return `
        <g>
          <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="8.5"
            fill="${isSel ? 'rgba(52,195,143,0.22)' : 'rgba(237,239,243,0.06)'}"
            stroke="${isSel ? '#34C38F' : 'rgba(237,239,243,0.24)'}" stroke-width="1.1" />
          <circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="1.9" fill="${isSel ? '#34C38F' : '#EDEFF3'}" />
          <circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="1.9" fill="${isSel ? '#34C38F' : '#EDEFF3'}" />
        </g>
      `;
    })
    .join('');

  const arrowsSvg = arrows
    .map((a, i) => renderCurvedArrowSvg(step, a, i, animateArrows))
    .join('');

  let hitsSvg = '';
  if (interactive) {
    const atomHits = step.atoms.map(
      (a) =>
        `<circle class="og-hit" data-node-id="${esc(a.id)}" cx="${a.x}" cy="${a.y}" r="18"><title>${esc(describeNode(step, a.id))}</title></circle>`
    );
    const bondHits = step.bonds.map((b) => {
      const pt = getNodePoint(step, b.id);
      if (!pt) return '';
      return `<circle class="og-hit" data-node-id="${esc(b.id)}" cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${b.order === 0 ? '20' : '16'}"><title>${esc(describeNode(step, b.id))}</title></circle>`;
    });
    const lpHits = step.lonePairs.map((lp) => {
      const pt = getLonePairPoint(lp, atoms);
      return `<circle class="og-hit" data-node-id="${esc(lp.id)}" cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="20"><title>${esc(describeNode(step, lp.id))}</title></circle>`;
    });
    hitsSvg = [...atomHits, ...bondHits, ...lpHits].join('');
  }

  return `
    <div class="og-canvas-wrap">
      <svg class="og-canvas-svg" viewBox="0 0 360 240" role="img" aria-label="${esc(step.title)}">
        <defs>
          <marker id="orgo-arrow-2e" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#34C38F" />
          </marker>
          <marker id="orgo-arrow-1e" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 1.5 5 L 9 5 L 3.5 1.2" fill="none" stroke="#D99B38" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </marker>
        </defs>
        ${bondsSvg}
        ${atomsSvg}
        ${lonePairsSvg}
        ${arrowsSvg}
        ${hitsSvg}
      </svg>
    </div>
  `;
}
