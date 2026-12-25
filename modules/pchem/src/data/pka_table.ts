export interface BufferPkaEntry {
  id: string;
  label: string;
  acidFormula: string;
  baseFormula: string;
  pKa: number;
  usefulRange: string;
}

/**
 * Curated offline pKa reference table for common wet-lab buffers (25 °C).
 */
export const COMMON_BUFFER_PKAS: readonly BufferPkaEntry[] = [
  {
    id: 'phosphate_1',
    label: 'Phosphate (pKa1)',
    acidFormula: 'H3PO4',
    baseFormula: 'H2PO4⁻',
    pKa: 2.15,
    usefulRange: '1.2–3.1',
  },
  {
    id: 'citrate_1',
    label: 'Citrate (pKa1)',
    acidFormula: 'H3Cit',
    baseFormula: 'H2Cit⁻',
    pKa: 3.13,
    usefulRange: '2.1–4.1',
  },
  {
    id: 'formate',
    label: 'Formate',
    acidFormula: 'HCOOH',
    baseFormula: 'HCOO⁻',
    pKa: 3.75,
    usefulRange: '2.8–4.8',
  },
  {
    id: 'acetate',
    label: 'Acetate',
    acidFormula: 'CH3COOH',
    baseFormula: 'CH3COO⁻',
    pKa: 4.76,
    usefulRange: '3.8–5.8',
  },
  {
    id: 'citrate_2',
    label: 'Citrate (pKa2)',
    acidFormula: 'H2Cit⁻',
    baseFormula: 'HCit²⁻',
    pKa: 4.76,
    usefulRange: '3.8–5.8',
  },
  {
    id: 'mes',
    label: 'MES',
    acidFormula: 'MES-H',
    baseFormula: 'MES⁻',
    pKa: 6.15,
    usefulRange: '5.5–6.7',
  },
  {
    id: 'carbonate_1',
    label: 'Bicarbonate (pKa1)',
    acidFormula: 'H2CO3',
    baseFormula: 'HCO3⁻',
    pKa: 6.35,
    usefulRange: '5.4–7.4',
  },
  {
    id: 'citrate_3',
    label: 'Citrate (pKa3)',
    acidFormula: 'HCit²⁻',
    baseFormula: 'Cit³⁻',
    pKa: 6.40,
    usefulRange: '5.4–7.4',
  },
  {
    id: 'phosphate_2',
    label: 'Phosphate (pKa2)',
    acidFormula: 'H2PO4⁻',
    baseFormula: 'HPO4²⁻',
    pKa: 7.20,
    usefulRange: '6.2–8.2',
  },
  {
    id: 'mops',
    label: 'MOPS',
    acidFormula: 'MOPS-H',
    baseFormula: 'MOPS⁻',
    pKa: 7.20,
    usefulRange: '6.5–7.9',
  },
  {
    id: 'hepes',
    label: 'HEPES',
    acidFormula: 'HEPES-H',
    baseFormula: 'HEPES⁻',
    pKa: 7.55,
    usefulRange: '6.8–8.2',
  },
  {
    id: 'tris',
    label: 'Tris',
    acidFormula: 'Tris-H⁺',
    baseFormula: 'Tris',
    pKa: 8.07,
    usefulRange: '7.1–9.1',
  },
  {
    id: 'borate',
    label: 'Borate',
    acidFormula: 'H3BO3',
    baseFormula: 'B(OH)4⁻',
    pKa: 9.24,
    usefulRange: '8.2–10.2',
  },
  {
    id: 'ammonium',
    label: 'Ammonium',
    acidFormula: 'NH4⁺',
    baseFormula: 'NH3',
    pKa: 9.25,
    usefulRange: '8.3–10.3',
  },
  {
    id: 'carbonate_2',
    label: 'Carbonate (pKa2)',
    acidFormula: 'HCO3⁻',
    baseFormula: 'CO3²⁻',
    pKa: 10.33,
    usefulRange: '9.3–11.3',
  },
  {
    id: 'phosphate_3',
    label: 'Phosphate (pKa3)',
    acidFormula: 'HPO4²⁻',
    baseFormula: 'PO4³⁻',
    pKa: 12.35,
    usefulRange: '11.4–13.4',
  },
];
