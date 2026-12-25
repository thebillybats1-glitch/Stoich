import { describe, expect, it } from 'vitest';
import {
  parseInstrumentOcrText,
  sanitizeSevenSegmentText,
} from '../parser';
import {
  computeReplicateStats,
  formatReadingsCsv,
  formatReadingsMarkdown,
  groupReadingsBySession,
} from '../stats_export';
import type { LabReading } from '../../types';

describe('Phase 4: 7-Segment LCD Sanitizer & Instrument OCR Parser', () => {
  it('sanitizes 7-segment glyph confusions without corrupting unit labels', () => {
    expect(sanitizeSevenSegmentText('TARE O.42Bl g STABLE')).toBe('0.4281 g');
    expect(sanitizeSevenSegmentText('HOLD pH 7.4l  24.B °C')).toBe('pH 7.41 24.8 °C');
    expect(sanitizeSevenSegmentText('AUTO O,3B4 Abs S40 nm')).toBe('0.384 Abs 540 nm');
  });

  it('extracts analytical balance, dual-readout pH meter, and spectrophotometer readings cleanly', () => {
    const bal = parseInstrumentOcrText('NET STABLE O.4281 g');
    expect(bal.best?.value).toBeCloseTo(0.4281, 4);
    expect(bal.best?.unit).toBe('g');
    expect(bal.best?.instrumentType).toBe('balance');

    const ph = parseInstrumentOcrText('ATC pH 7.4l  24.8 °C');
    expect(ph.best?.value).toBeCloseTo(7.41, 2);
    expect(ph.best?.unit).toBe('pH');
    expect(ph.best?.instrumentType).toBe('ph_meter');
    expect(ph.best?.tempC).toBeCloseTo(24.8, 1);

    const spec = parseInstrumentOcrText('O.384 Abs  S40 nm');
    expect(spec.best?.value).toBeCloseTo(0.384, 3);
    expect(spec.best?.unit).toBe('Abs');
    expect(spec.best?.instrumentType).toBe('spec');
    expect(spec.best?.wavelengthNm).toBe(540);
  });
});

describe('Phase 4: Replicate Statistics & CSV/Markdown Exports', () => {
  const sampleReadings: LabReading[] = [
    {
      id: 'lab_1',
      value: 0.428,
      unit: 'g',
      instrumentType: 'balance',
      sampleLabel: 'Trial 1',
      sessionTag: 'Aspirin Yield',
      wavelengthNm: null,
      tempC: null,
      source: 'ocr',
      note: 'Dry crystals',
      timestamp: Date.parse('2026-12-25T10:00:00Z'),
      updatedAt: Date.parse('2026-12-25T10:00:00Z'),
      deletedAt: null,
    },
    {
      id: 'lab_2',
      value: 0.432,
      unit: 'g',
      instrumentType: 'balance',
      sampleLabel: 'Trial 2',
      sessionTag: 'Aspirin Yield',
      wavelengthNm: null,
      tempC: null,
      source: 'ocr',
      note: '',
      timestamp: Date.parse('2026-12-25T10:05:00Z'),
      updatedAt: Date.parse('2026-12-25T10:05:00Z'),
      deletedAt: null,
    },
    {
      id: 'lab_3',
      value: 0.430,
      unit: 'g',
      instrumentType: 'balance',
      sampleLabel: 'Trial 3',
      sessionTag: 'Aspirin Yield',
      wavelengthNm: null,
      tempC: null,
      source: 'manual',
      note: 'Check, "verified"',
      timestamp: Date.parse('2026-12-25T10:10:00Z'),
      updatedAt: Date.parse('2026-12-25T10:10:00Z'),
      deletedAt: null,
    },
    {
      id: 'lab_deleted',
      value: 99.9,
      unit: 'g',
      instrumentType: 'balance',
      sampleLabel: 'Deleted',
      sessionTag: 'Aspirin Yield',
      wavelengthNm: null,
      tempC: null,
      source: 'manual',
      note: '',
      timestamp: Date.parse('2026-12-25T10:15:00Z'),
      updatedAt: Date.parse('2026-12-25T10:15:00Z'),
      deletedAt: Date.parse('2026-12-25T10:16:00Z'),
    },
  ];

  it('computes exact mean, sample SD (n-1), and %RSD while excluding soft-deleted readings', () => {
    const groups = groupReadingsBySession(sampleReadings);
    expect(groups).toHaveLength(1);
    expect(groups[0].readings).toHaveLength(3);

    const stats = groups[0].statsByUnit[0];
    expect(stats.n).toBe(3);
    expect(stats.mean).toBeCloseTo(0.43, 5);
    expect(stats.sd).toBeCloseTo(0.002, 5);
    expect(stats.rsdPercent).toBeCloseTo((0.002 / 0.43) * 100, 3);

    const single = computeReplicateStats([7.42], 'Buffer', 'pH');
    expect(single.sd).toBeNull();
    expect(single.rsdPercent).toBeNull();
  });

  it('exports RFC-4180 escaped CSV and Markdown table with replicate summary', () => {
    const csv = formatReadingsCsv(sampleReadings);
    expect(csv.split('\n')).toHaveLength(4); // header + 3 active rows
    expect(csv).toContain('"Check, ""verified"""');
    expect(csv).not.toContain('99.9');

    const md = formatReadingsMarkdown(sampleReadings, 'Aspirin Lab');
    expect(md).toContain('### Aspirin Lab');
    expect(md).toContain('**0.428 g**');
    expect(md).toContain('**Replicate Summary:**');
    expect(md).toContain('% RSD');
  });
});
