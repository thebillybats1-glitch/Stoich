import { describe, expect, it } from 'vitest';
import {
  analyzeTitrationSeries,
  estimatePKw,
  fitBeerLambert,
  parseXyPairsText,
  solveAcidBasePH,
} from '../analytical';

describe('analytical chemistry engine', () => {
  it('computes temperature-adjusted pKw and exact acid-base pH', () => {
    expect(estimatePKw(25)).toBeCloseTo(14.0, 1);
    expect(estimatePKw(37)).toBeLessThan(13.8);

    const sa = solveAcidBasePH({ mode: 'strong_acid', concM: 0.01 });
    expect(sa.pH).toBeCloseTo(2.0, 2);

    const wa = solveAcidBasePH({ mode: 'weak_acid', concM: 0.1, pKa: 4.76 });
    expect(wa.pH).toBeCloseTo(2.88, 2);

    const wb = solveAcidBasePH({ mode: 'weak_base', concM: 0.1, pKa: 4.75 }); // pKb = 4.75
    expect(wb.pH).toBeCloseTo(11.12, 1);
  });

  it('finds titration equivalence point and half-equivalence pKa', () => {
    const res = analyzeTitrationSeries([
      { volumeMl: 0, pH: 2.88 },
      { volumeMl: 12.5, pH: 4.76 },
      { volumeMl: 20, pH: 5.36 },
      { volumeMl: 24.5, pH: 6.5 },
      { volumeMl: 25.5, pH: 10.9 },
      { volumeMl: 30, pH: 12.0 },
    ]);
    expect(res.equivalenceVolMl).toBeCloseTo(25.0, 1);
    expect(res.estimatedPka).toBeCloseTo(4.76, 1);
  });

  it('fits Beer-Lambert line and solves unknown concentration', () => {
    const res = fitBeerLambert(
      [
        { conc: 0, abs: 0 },
        { conc: 0.1, abs: 0.15 },
        { conc: 0.2, abs: 0.3 },
        { conc: 0.4, abs: 0.6 },
      ],
      0.45
    );
    expect(res.slope).toBeCloseTo(1.5, 4);
    expect(res.rSquared).toBeCloseTo(1.0, 4);
    expect(res.solvedUnknownConc).toBeCloseTo(0.3, 4);
    expect(res.extrapolated).toBe(false);
  });

  it('parses multiline xy pairs flexibly', () => {
    const pts = parseXyPairsText('0.0 mL  2.88\n12.5, 4.76\n25.0: pH 8.72');
    expect(pts).toEqual([
      { x: 0, y: 2.88 },
      { x: 12.5, y: 4.76 },
      { x: 25, y: 8.72 },
    ]);
  });
});
