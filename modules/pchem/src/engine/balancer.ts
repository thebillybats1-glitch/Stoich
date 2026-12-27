import { parseFormula, type ParsedFormula } from './formula';

/* -------------------- Exact Arbitrary-Precision Rational Arithmetic -------------------- */
function absBig(n: bigint): bigint {
  return n < 0n ? -n : n;
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = absBig(a);
  let y = absBig(b);
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

function lcmBig(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  return absBig((a / gcdBig(a, b)) * b);
}

class Frac {
  readonly num: bigint;
  readonly den: bigint;

  constructor(num: bigint, den: bigint = 1n) {
    if (den === 0n) throw new Error('Division by zero in rational solver.');
    if (num === 0n) {
      this.num = 0n;
      this.den = 1n;
      return;
    }
    const sign = den < 0n ? -1n : 1n;
    const g = gcdBig(num, den);
    this.num = (sign * num) / g;
    this.den = absBig(den) / g;
  }

  static ZERO = new Frac(0n, 1n);
  static ONE = new Frac(1n, 1n);

  isZero(): boolean {
    return this.num === 0n;
  }

  neg(): Frac {
    return new Frac(-this.num, this.den);
  }

  add(o: Frac): Frac {
    return new Frac(this.num * o.den + o.num * this.den, this.den * o.den);
  }

  sub(o: Frac): Frac {
    return new Frac(this.num * o.den - o.num * this.den, this.den * o.den);
  }

  mul(o: Frac): Frac {
    return new Frac(this.num * o.num, this.den * o.den);
  }

  div(o: Frac): Frac {
    if (o.isZero()) throw new Error('Division by zero in rational solver.');
    return new Frac(this.num * o.den, this.den * o.num);
  }
}

const MAX_EQUATION_LEN = 512;
const MAX_SPECIES = 20;
const MAX_ELEMENTS = 25;

export interface BalancedSpecies {
  formula: string;
  coefficient: number;
  parsed: ParsedFormula;
}

export interface BalancedEquation {
  reactants: BalancedSpecies[];
  products: BalancedSpecies[];
  formatted: string;
}

function stripLeadingCoefficient(term: string): string {
  const trimmed = term.trim();
  // Strip optional leading integer coefficient (e.g. "2 H2O" or "2H2O")
  // Do NOT strip if the term is empty after stripping
  const match = trimmed.match(/^\d+\s*(.+)$/);
  return match ? match[1].trim() : trimmed;
}

function splitSpeciesSide(side: string): string[] {
  // Split on "+" that is NOT immediately preceded by "^" or inside brackets
  const out: string[] = [];
  let start = 0;
  let depth = 0;
  for (let i = 0; i < side.length; i++) {
    const ch = side[i];
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    else if (ch === ')' || ch === ']' || ch === '}') depth = Math.max(0, depth - 1);
    else if (ch === '+' && depth === 0) {
      const prev = side.slice(start, i).trim();
      const rest = side.slice(i + 1).trim();
      // Distinguish ionic charge "+" (e.g. "Fe^3+ + Cl-") from addition "+"
      if (prev.length > 0 && rest.length > 0 && !prev.endsWith('^')) {
        // If previous ends with digit or element and next starts with whitespace or "+" is surrounded by spaces,
        // or previous does not look like an ionic charge awaiting separator
        const nextChar = side[i + 1];
        if (nextChar === ' ' || nextChar === '\t' || /[A-Za-z0-9(\[{]/.test(nextChar)) {
          // Handle "NH4+ + OH-": when "+" is immediately followed by whitespace + "+", wait for second "+"
          if (rest.startsWith('+')) {
            continue;
          }
          out.push(prev);
          start = i + 1;
        }
      }
    }
  }
  const tail = side.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

/**
 * Automatically balance a chemical equation using exact BigInt rational Gaussian
 * elimination (RREF nullspace solver).
 */
export function balanceEquation(rawEquation: string): BalancedEquation {
  const input = String(rawEquation ?? '').trim();
  if (!input) {
    throw new Error('Enter a reaction (e.g., Fe2O3 + CO -> Fe + CO2).');
  }
  if (input.length > MAX_EQUATION_LEN) {
    throw new Error(`Equation exceeds maximum length (${MAX_EQUATION_LEN} characters).`);
  }

  const arrowMatch = input.match(/\s*(?:->|=>|→|⇌|=)\s*/);
  if (!arrowMatch || arrowMatch.index === undefined) {
    throw new Error('Equation must include a reaction arrow (->, =>, →, or =).');
  }

  const lhsRaw = input.slice(0, arrowMatch.index).trim();
  const rhsRaw = input.slice(arrowMatch.index + arrowMatch[0].length).trim();

  if (!lhsRaw || !rhsRaw) {
    throw new Error('Both reactants and products are required.');
  }

  const reactantFormulas = splitSpeciesSide(lhsRaw).map(stripLeadingCoefficient);
  const productFormulas = splitSpeciesSide(rhsRaw).map(stripLeadingCoefficient);

  if (reactantFormulas.length === 0 || productFormulas.length === 0) {
    throw new Error('Provide at least one reactant and one product.');
  }
  if (reactantFormulas.length + productFormulas.length > MAX_SPECIES) {
    throw new Error(`Equation exceeds maximum species limit (${MAX_SPECIES}).`);
  }

  const parsedReactants = reactantFormulas.map((f) => parseFormula(f));
  const parsedProducts = productFormulas.map((f) => parseFormula(f));

  const lhsElements = new Set<string>();
  const rhsElements = new Set<string>();
  parsedReactants.forEach((p) => Object.keys(p.counts).forEach((e) => lhsElements.add(e)));
  parsedProducts.forEach((p) => Object.keys(p.counts).forEach((e) => rhsElements.add(e)));

  for (const el of lhsElements) {
    if (!rhsElements.has(el)) {
      throw new Error(`Element "${el}" appears in reactants but is missing from products.`);
    }
  }
  for (const el of rhsElements) {
    if (!lhsElements.has(el)) {
      throw new Error(`Element "${el}" appears in products but is missing from reactants.`);
    }
  }

  const elements = Array.from(lhsElements).sort();
  if (elements.length > MAX_ELEMENTS) {
    throw new Error(`Equation exceeds maximum unique elements (${MAX_ELEMENTS}).`);
  }
  const numReactants = parsedReactants.length;
  const numSpecies = numReactants + parsedProducts.length;
  const allParsed = [...parsedReactants, ...parsedProducts];

  // Build integer conservation matrix A (elements x species)
  // Scale non-integer counts if any decimal formulas exist
  const matrix: Frac[][] = elements.map((el) =>
    allParsed.map((sp, col) => {
      const cnt = sp.counts[el] ?? 0;
      const scaled = BigInt(Math.round(cnt * 10000));
      const f = new Frac(scaled, 10000n);
      return col < numReactants ? f : f.neg();
    })
  );

  // Compute Reduced Row Echelon Form (RREF)
  const rows = matrix.length;
  const cols = numSpecies;
  const pivotCols: number[] = [];
  let r = 0;

  for (let c = 0; c < cols && r < rows; c++) {
    let pivotRow = -1;
    for (let i = r; i < rows; i++) {
      if (!matrix[i][c].isZero()) {
        pivotRow = i;
        break;
      }
    }
    if (pivotRow === -1) continue;

    if (pivotRow !== r) {
      const tmp = matrix[r];
      matrix[r] = matrix[pivotRow];
      matrix[pivotRow] = tmp;
    }

    const pivotVal = matrix[r][c];
    for (let j = c; j < cols; j++) {
      matrix[r][j] = matrix[r][j].div(pivotVal);
    }

    for (let i = 0; i < rows; i++) {
      if (i !== r && !matrix[i][c].isZero()) {
        const factor = matrix[i][c];
        for (let j = c; j < cols; j++) {
          matrix[i][j] = matrix[i][j].sub(factor.mul(matrix[r][j]));
        }
      }
    }

    pivotCols.push(c);
    r++;
  }

  const pivotSet = new Set(pivotCols);
  const freeCols: number[] = [];
  for (let c = 0; c < cols; c++) {
    if (!pivotSet.has(c)) freeCols.push(c);
  }

  if (freeCols.length === 0) {
    throw new Error('This reaction has no non-trivial balanced solution.');
  }
  if (freeCols.length > 1) {
    throw new Error(
      'Equation has multiple independent solutions (underdetermined system). Split into individual reactions.'
    );
  }

  const freeCol = freeCols[0];
  const solution: Frac[] = Array.from({ length: cols }, () => Frac.ZERO);
  solution[freeCol] = Frac.ONE;

  for (let i = 0; i < pivotCols.length; i++) {
    const pCol = pivotCols[i];
    solution[pCol] = matrix[i][freeCol].neg();
  }

  // Scale rational vector to smallest positive integers
  let commonDen = 1n;
  for (const val of solution) {
    commonDen = lcmBig(commonDen, val.den);
  }
  let intCoeffs = solution.map((val) => (val.num * commonDen) / val.den);

  if (intCoeffs[0] < 0n) {
    intCoeffs = intCoeffs.map((c) => -c);
  }

  if (intCoeffs.some((c) => c <= 0n)) {
    throw new Error(
      'Cannot balance with strictly positive stoichiometric coefficients. Check reactants and products.'
    );
  }

  let overallGcd = intCoeffs[0];
  for (let i = 1; i < intCoeffs.length; i++) {
    overallGcd = gcdBig(overallGcd, intCoeffs[i]);
  }
  const maxSafe = BigInt(Number.MAX_SAFE_INTEGER);
  const coeffs = intCoeffs.map((c) => {
    const reduced = c / overallGcd;
    if (reduced > maxSafe) {
      throw new Error('Stoichiometric coefficients exceed safe integer range.');
    }
    return Number(reduced);
  });

  const reactants: BalancedSpecies[] = reactantFormulas.map((formula, idx) => ({
    formula,
    coefficient: coeffs[idx],
    parsed: parsedReactants[idx],
  }));

  const products: BalancedSpecies[] = productFormulas.map((formula, idx) => ({
    formula,
    coefficient: coeffs[numReactants + idx],
    parsed: parsedProducts[idx],
  }));

  // Final conservation verification
  for (const el of elements) {
    const lhsTotal = reactants.reduce(
      (sum, sp) => sum + sp.coefficient * (sp.parsed.counts[el] ?? 0),
      0
    );
    const rhsTotal = products.reduce(
      (sum, sp) => sum + sp.coefficient * (sp.parsed.counts[el] ?? 0),
      0
    );
    if (Math.abs(lhsTotal - rhsTotal) > 1e-6) {
      throw new Error(`Conservation check failed for element "${el}".`);
    }
  }

  const fmtSide = (list: BalancedSpecies[]) =>
    list
      .map((sp) => (sp.coefficient === 1 ? sp.formula : `${sp.coefficient} ${sp.formula}`))
      .join(' + ');

  return {
    reactants,
    products,
    formatted: `${fmtSide(reactants)} → ${fmtSide(products)}`,
  };
}

export type AmountUnit = 'g' | 'mg' | 'kg' | 'mol' | 'mmol';

export interface ReactantAmountInput {
  amount: number;
  unit: AmountUnit;
}

export interface ReactantStoichSummary {
  formula: string;
  coefficient: number;
  molarMass: number;
  molesProvided: number;
  reactionEquivalents: number;
  isLimiting: boolean;
  excessMoles: number;
  excessGrams: number;
}

export interface StoichiometryResult {
  limitingIndex: number;
  limitingFormula: string;
  reactionExtentMol: number;
  reactantSummaries: ReactantStoichSummary[];
  targetProduct: {
    formula: string;
    coefficient: number;
    molarMass: number;
    theoreticalYieldMol: number;
    theoreticalYieldGrams: number;
    actualYieldGrams: number | null;
    percentYield: number | null;
  };
}

export function amountToMoles(
  amount: number,
  unit: AmountUnit,
  molarMass: number
): number {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('Amount must be a non-negative number.');
  }
  if (unit === 'mol') return amount;
  if (unit === 'mmol') return amount * 1e-3;
  if (molarMass <= 0) throw new Error('Invalid molar mass.');
  if (unit === 'g') return amount / molarMass;
  if (unit === 'mg') return (amount * 1e-3) / molarMass;
  if (unit === 'kg') return (amount * 1e3) / molarMass;
  return amount / molarMass;
}

export function amountToGrams(
  amount: number,
  unit: AmountUnit,
  molarMass: number
): number {
  if (unit === 'g') return amount;
  if (unit === 'mg') return amount * 1e-3;
  if (unit === 'kg') return amount * 1e3;
  if (unit === 'mol') return amount * molarMass;
  return amount * 1e-3 * molarMass;
}

/**
 * Compute limiting reagent, excess remaining, theoretical yield, and percent yield
 * for a balanced chemical equation.
 */
export function computeStoichiometry(
  balanced: BalancedEquation,
  reactantInputs: Array<ReactantAmountInput | null>,
  targetProductIndex: number,
  actualYieldInput?: ReactantAmountInput | null
): StoichiometryResult {
  if (targetProductIndex < 0 || targetProductIndex >= balanced.products.length) {
    throw new Error('Invalid target product selection.');
  }

  const provided = balanced.reactants.map((r, idx) => {
    const inp = reactantInputs[idx];
    if (!inp || !Number.isFinite(inp.amount) || inp.amount <= 0) {
      return null;
    }
    const moles = amountToMoles(inp.amount, inp.unit, r.parsed.molarMass);
    return {
      idx,
      moles,
      equivalents: moles / r.coefficient,
    };
  });

  const active = provided.filter((p): p is NonNullable<typeof p> => p !== null);
  if (active.length === 0) {
    throw new Error('Enter a positive mass or mole amount for at least one reactant.');
  }

  active.sort((a, b) => a.equivalents - b.equivalents);
  const limiting = active[0];
  const extent = limiting.equivalents;

  const reactantSummaries: ReactantStoichSummary[] = balanced.reactants.map(
    (r, idx) => {
      const p = provided[idx];
      const molesProvided = p ? p.moles : 0;
      const reactionEquivalents = p ? p.equivalents : 0;
      const isLimiting = idx === limiting.idx;
      const consumedMol = extent * r.coefficient;
      const excessMoles = p ? Math.max(0, molesProvided - consumedMol) : 0;
      const excessGrams = excessMoles * r.parsed.molarMass;
      return {
        formula: r.formula,
        coefficient: r.coefficient,
        molarMass: r.parsed.molarMass,
        molesProvided,
        reactionEquivalents,
        isLimiting,
        excessMoles,
        excessGrams,
      };
    }
  );

  const prod = balanced.products[targetProductIndex];
  const theoreticalYieldMol = extent * prod.coefficient;
  const theoreticalYieldGrams = theoreticalYieldMol * prod.parsed.molarMass;

  let actualYieldGrams: number | null = null;
  let percentYield: number | null = null;
  if (
    actualYieldInput &&
    Number.isFinite(actualYieldInput.amount) &&
    actualYieldInput.amount >= 0
  ) {
    actualYieldGrams = amountToGrams(
      actualYieldInput.amount,
      actualYieldInput.unit,
      prod.parsed.molarMass
    );
    percentYield =
      theoreticalYieldGrams > 0
        ? (actualYieldGrams / theoreticalYieldGrams) * 100
        : null;
  }

  return {
    limitingIndex: limiting.idx,
    limitingFormula: balanced.reactants[limiting.idx].formula,
    reactionExtentMol: extent,
    reactantSummaries,
    targetProduct: {
      formula: prod.formula,
      coefficient: prod.coefficient,
      molarMass: prod.parsed.molarMass,
      theoreticalYieldMol,
      theoreticalYieldGrams,
      actualYieldGrams,
      percentYield,
    },
  };
}
