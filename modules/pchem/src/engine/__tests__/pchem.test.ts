import { describe, expect, it } from 'vitest';
import { parseFormula } from '../formula';
import { balanceEquation, computeStoichiometry } from '../balancer';
import { solveBufferPH, solveDilution, solveMolarity } from '../solutions';
import {
  solveArrhenius,
  solveEquilibrium,
  solveGibbs,
  solveKinetics,
} from '../thermo_kinetics';
import { renderKineticsDecaySvg } from '../../svg_curve';

describe('Phase 2: Formula Parser', () => {
  it('parses hydrates, nested parentheses, and coordination complexes accurately', () => {
    const cuso4 = parseFormula('CuSO4·5H2O');
    expect(cuso4.counts).toEqual({ Cu: 1, S: 1, O: 9, H: 10 });
    expect(cuso4.molarMass).toBeCloseTo(249.68, 1);

    const cuso4Dot = parseFormula('CuSO4.5H2O');
    expect(cuso4Dot.counts).toEqual(cuso4.counts);

    const ca3po42 = parseFormula('Ca3(PO4)2');
    expect(ca3po42.counts).toEqual({ Ca: 3, P: 2, O: 8 });
    expect(ca3po42.molarMass).toBeCloseTo(310.17, 1);

    const cobaltComplex = parseFormula('[Co(NH3)6]Cl3');
    expect(cobaltComplex.counts).toEqual({ Co: 1, N: 6, H: 18, Cl: 3 });
    expect(cobaltComplex.molarMass).toBeCloseTo(267.48, 1);

    const ferrocyanide = parseFormula('K4[Fe(CN)6]');
    expect(ferrocyanide.counts).toEqual({ K: 4, Fe: 1, C: 6, N: 6 });
    expect(ferrocyanide.molarMass).toBeCloseTo(368.34, 1);
  });

  it('strips ionic charges and rejects invalid syntax cleanly', () => {
    const sulfate = parseFormula('SO4^2-');
    expect(sulfate.counts).toEqual({ S: 1, O: 4 });
    const ammonium = parseFormula('NH4+');
    expect(ammonium.counts).toEqual({ N: 1, H: 4 });

    expect(() => parseFormula('Ca(OH2')).toThrow(/closing bracket/i);
    expect(() => parseFormula('Xx2O3')).toThrow(/Unknown chemical element/i);
  });

  it('handles non-stoichiometric decimal subscripts and blocks pathological inputs safely', () => {
    const wustite = parseFormula('Fe0.95O');
    expect(wustite.counts.Fe).toBeCloseTo(0.95, 4);
    expect(wustite.counts.O).toBe(1);

    const ironOxide = parseFormula('Fe1.5O2');
    expect(ironOxide.counts.Fe).toBeCloseTo(1.5, 4);
    expect(ironOxide.counts.O).toBe(2);

    const ybco = parseFormula('YBa2Cu3O6.9');
    expect(ybco.counts.O).toBeCloseTo(6.9, 4);

    // Pathological nesting, oversize length, and numeric overflow
    expect(() => parseFormula('('.repeat(25) + 'H' + ')'.repeat(25))).toThrow(/nesting|depth/i);
    expect(() => parseFormula('H2O'.repeat(100))).toThrow(/maximum length/i);
    expect(() => parseFormula('((((H999)999)999)999)')).toThrow(/safe limit/i);
    expect(() => balanceEquation('H2 + O2 -> H2O' + ' '.repeat(510))).not.toThrow();
    expect(() => balanceEquation('H2 + ' + 'O2 + '.repeat(25) + 'N2 -> H2O')).toThrow(/species|length/i);
  });
});

describe('Phase 2: Exact Rational Equation Balancer & Stoichiometry', () => {
  it('balances iron reduction, propane combustion, and permanganate redox equations', () => {
    const fe = balanceEquation('Fe2O3 + CO -> Fe + CO2');
    expect(fe.reactants.map((r) => r.coefficient)).toEqual([1, 3]);
    expect(fe.products.map((p) => p.coefficient)).toEqual([2, 3]);

    const c3h8 = balanceEquation('C3H8 + O2 -> CO2 + H2O');
    expect(c3h8.reactants.map((r) => r.coefficient)).toEqual([1, 5]);
    expect(c3h8.products.map((p) => p.coefficient)).toEqual([3, 4]);

    const kmno4 = balanceEquation('KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2');
    expect(kmno4.reactants.map((r) => r.coefficient)).toEqual([2, 16]);
    expect(kmno4.products.map((p) => p.coefficient)).toEqual([2, 2, 8, 5]);
  });

  it('computes limiting reagent, excess, theoretical yield, and percent yield', () => {
    const eq = balanceEquation('Fe2O3 + CO -> Fe + CO2');
    // 15.969 g Fe2O3 = ~0.100 mol (needs 0.300 mol CO)
    // 11.204 g CO = ~0.400 mol (excess by 0.100 mol)
    // Theoretical Fe = 0.200 mol * 55.845 = ~11.169 g
    const res = computeStoichiometry(
      eq,
      [
        { amount: 15.969, unit: 'g' },
        { amount: 11.204, unit: 'g' },
      ],
      0,
      { amount: 9.5, unit: 'g' }
    );
    expect(res.limitingFormula).toBe('Fe2O3');
    expect(res.targetProduct.theoreticalYieldMol).toBeCloseTo(0.2, 2);
    expect(res.targetProduct.theoreticalYieldGrams).toBeCloseTo(11.17, 1);
    expect(res.targetProduct.percentYield).toBeCloseTo((9.5 / 11.169) * 100, 0);
    expect(res.reactantSummaries[1].excessMoles).toBeCloseTo(0.1, 2);
  });

  it('rejects impossible equations clearly', () => {
    expect(() => balanceEquation('H2 + O2 -> CO2')).toThrow(/missing/i);
  });
});

describe('Phase 2: Solutions & Acid-Base Suite', () => {
  it('solves C1V1 = C2V2 for any missing variable across mixed units', () => {
    const v1Res = solveDilution({
      c1: 2.0,
      c1Unit: 'M',
      v1: null,
      v1Unit: 'mL',
      c2: 50,
      c2Unit: 'mM',
      v2: 500,
      v2Unit: 'mL',
    });
    expect(v1Res.solvedField).toBe('v1');
    expect(v1Res.v1).toBeCloseTo(12.5, 4);
    expect(v1Res.dilutionFactor).toBeCloseTo(40, 4);

    const c2Res = solveDilution({
      c1: 1.0,
      c1Unit: 'M',
      v1: 10,
      v1Unit: 'mL',
      c2: null,
      c2Unit: 'mM',
      v2: 1.0,
      v2Unit: 'L',
    });
    expect(c2Res.c2).toBeCloseTo(10, 4);
  });

  it('solves molarity, ppm/ppb, and optional molality', () => {
    const res = solveMolarity({
      mass: null,
      massUnit: 'g',
      molarMass: 58.44,
      volume: 500,
      volumeUnit: 'mL',
      molarity: 0.1,
      molarityUnit: 'M',
      solventMassKg: 0.5,
    });
    expect(res.mass).toBeCloseTo(2.922, 3);
    expect(res.ppmMgPerL).toBeCloseTo(5844, 0);
    expect(res.molalityMolPerKg).toBeCloseTo(0.1, 3);
  });

  it('solves Henderson-Hasselbalch and warns outside 0.1–10 ratio or dilute range', () => {
    const okBuf = solveBufferPH({
      pH: null,
      pKa: 4.76,
      baseConc: 100,
      baseUnit: 'mM',
      acidConc: 100,
      acidUnit: 'mM',
    });
    expect(okBuf.pH).toBeCloseTo(4.76, 3);
    expect(okBuf.warnings).toHaveLength(0);

    const outOfRange = solveBufferPH({
      pH: null,
      pKa: 4.76,
      baseConc: 500,
      baseUnit: 'mM',
      acidConc: 10,
      acidUnit: 'mM',
    });
    expect(outOfRange.ratio).toBeCloseTo(50, 2);
    expect(outOfRange.warnings.length).toBeGreaterThanOrEqual(1);

    const solveBase = solveBufferPH({
      pH: 7.5,
      pKa: 7.2,
      baseConc: null,
      baseUnit: 'mM',
      acidConc: 50,
      acidUnit: 'mM',
    });
    expect(solveBase.baseConc).toBeCloseTo(50 * Math.pow(10, 0.3), 2);
  });
});

describe('Phase 2: Thermodynamics & Kinetics', () => {
  it('solves Gibbs free energy with unit normalization and crossover T_eq', () => {
    // Haber-Bosch: dH = -92.4 kJ/mol, dS = -198.7 J/(mol*K), T = 25 C (298.15 K)
    // dG = -92.4 - 298.15 * (-0.1987) = -33.157 kJ/mol; T_eq = 92400 / 198.7 = 465.02 K
    const res = solveGibbs({
      dG: null,
      dGUnit: 'kJ/mol',
      dH: -92.4,
      dHUnit: 'kJ/mol',
      T: 25,
      TUnit: 'C',
      dS: -198.7,
      dSUnit: 'J/(mol·K)',
    });
    expect(res.dG).toBeCloseTo(-33.16, 1);
    expect(res.spontaneous).toBe(true);
    expect(res.crossoverTK).toBeCloseTo(465.02, 1);
  });

  it('round-trips equilibrium constant ΔG° = -RT ln K', () => {
    const resK = solveEquilibrium({
      dG0: -5.708,
      dG0Unit: 'kJ/mol',
      T: 298.15,
      TUnit: 'K',
      K: null,
    });
    expect(resK.K).toBeCloseTo(10, 1);

    const resDG = solveEquilibrium({
      dG0: null,
      dG0Unit: 'kJ/mol',
      T: 298.15,
      TUnit: 'K',
      K: 100,
    });
    expect(resDG.dG0).toBeCloseTo(-11.416, 2);
  });

  it('solves 0th, 1st, and 2nd-order kinetics, half-lives, SVG decay curve, and Arrhenius Ea', () => {
    const k0 = solveKinetics({ order: 0, a0: 1.0, at: null, k: 0.1, t: 3, timeUnit: 's' });
    expect(k0.at).toBeCloseTo(0.7, 4);
    expect(k0.halfLife).toBeCloseTo(5.0, 4);

    const k1 = solveKinetics({ order: 1, a0: 0.8, at: null, k: Math.LN2 / 10, t: 20, timeUnit: 'min' });
    expect(k1.at).toBeCloseTo(0.2, 4);
    expect(k1.halfLife).toBeCloseTo(10, 4);
    expect(renderKineticsDecaySvg(k1)).toContain('<svg');

    const k2 = solveKinetics({ order: 2, a0: 0.5, at: null, k: 0.4, t: 5, timeUnit: 's' });
    // 1/[A] = 2 + 2 = 4 => [A] = 0.25 (exact half-life)
    expect(k2.at).toBeCloseTo(0.25, 4);
    expect(k2.halfLife).toBeCloseTo(5.0, 4);

    // Arrhenius: doubling rate from 25 C to 35 C gives Ea ~ 52.9 kJ/mol
    const arr = solveArrhenius({
      k1: 1,
      T1: 25,
      T1Unit: 'C',
      k2: 2,
      T2: 35,
      T2Unit: 'C',
      EaKJ: null,
    });
    expect(arr.EaKJ).toBeCloseTo(52.9, 1);
  });
});
