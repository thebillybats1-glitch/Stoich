import { describe, expect, it } from 'vitest';
import { parseLabNoteText } from '../parser';

describe('parseLabNoteText', () => {
  it('detects buffer/pH, formula, timer, and task from a multi-line lab note', () => {
    const note = `
      Acetate buffer prep at 25.0 °C
      0.10 M CH3COOH and 0.15 M NaOAc
      Measured pH 4.94
      Weigh 1.245 g NaCl in 250 mL
      Stir 15 min
      TODO: calibrate pH probe at 4.01 and 7.00
    `;
    const res = parseLabNoteText(note);
    const kinds = res.actions.map((a) => a.kind);
    expect(kinds).toContain('buffer');
    expect(kinds).toContain('molarity');
    expect(kinds).toContain('timer');
    expect(kinds).toContain('task');

    const buf = res.actions.find((a) => a.kind === 'buffer');
    expect(buf?.kind).toBe('buffer');
    if (buf?.kind === 'buffer') {
      expect(buf.pH).toBe(4.94);
      expect(buf.pKa).toBe(4.76);
      expect(buf.acidConc).toBe(0.1);
      expect(buf.baseConc).toBe(0.15);
      expect(buf.tempC).toBe(25);
    }

    const timer = res.actions.find((a) => a.kind === 'timer');
    if (timer?.kind === 'timer') expect(timer.durationMin).toBe(15);
  });

  it('detects titration series and Beer-Lambert calibration data', () => {
    const titr = `
      0.0 mL  2.88
      12.5 mL  4.76
      25.0 mL  8.72
      30.0 mL  12.01
    `;
    const r1 = parseLabNoteText(titr);
    const act1 = r1.actions.find((a) => a.kind === 'titration');
    expect(act1?.kind).toBe('titration');
    if (act1?.kind === 'titration') {
      expect(act1.points.length).toBe(4);
      expect(act1.points[2].volumeMl).toBe(25);
      expect(act1.points[2].pH).toBe(8.72);
    }

    const bl = `
      Wavelength 540 nm
      0.10 mM  0.142 Abs
      0.20 mM  0.289 Abs
      0.40 mM  0.576 Abs
      unknown  0.355 Abs
    `;
    const r2 = parseLabNoteText(bl);
    const act2 = r2.actions.find((a) => a.kind === 'beer_lambert');
    expect(act2?.kind).toBe('beer_lambert');
    if (act2?.kind === 'beer_lambert') {
      expect(act2.wavelengthNm).toBe(540);
      expect(act2.standards.length).toBe(3);
      expect(act2.unknownAbs).toBe(0.355);
    }
  });

  it('detects dilution, equation balancing, and Orgo mechanism hints', () => {
    const note = `
      Dilute 10 mL of 2.0 M HCl -> 100 mL
      H2 + O2 -> H2O
      SN2 synthesis with 1-bromobutane + NaCN
    `;
    const res = parseLabNoteText(note);
    expect(res.actions.some((a) => a.kind === 'dilution')).toBe(true);
    expect(res.actions.some((a) => a.kind === 'equation')).toBe(true);
    const orgo = res.actions.find((a) => a.kind === 'orgo');
    expect(orgo?.kind).toBe('orgo');
    if (orgo?.kind === 'orgo') expect(orgo.deckId).toBe('sn2');
  });

  it('stays fast on adversarial whitespace-heavy inputs (no ReDoS)', () => {
    const bomb = '12.5 mL' + ' '.repeat(5000) + 'X\n' + '0.1 mM' + ' '.repeat(5000) + 'Y';
    const t0 = performance.now();
    const res = parseLabNoteText(bomb);
    const elapsedMs = performance.now() - t0;
    expect(elapsedMs).toBeLessThan(50);
    expect(res.actions).toEqual([]);
  });
});
