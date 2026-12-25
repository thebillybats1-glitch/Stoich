import type { LabReading } from '../types';

export interface ReplicateStats {
  sessionTag: string;
  unit: string;
  n: number;
  mean: number;
  sd: number | null; // sample SD (n - 1)
  rsdPercent: number | null; // (sd / |mean|) * 100
  min: number;
  max: number;
}

export interface SessionGroup {
  sessionTag: string;
  readings: LabReading[];
  statsByUnit: ReplicateStats[];
}

export function computeReplicateStats(
  values: number[],
  sessionTag: string,
  unit: string
): ReplicateStats {
  const n = values.length;
  if (n === 0) {
    return {
      sessionTag,
      unit,
      n: 0,
      mean: 0,
      sd: null,
      rsdPercent: null,
      min: 0,
      max: 0,
    };
  }
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const min = Math.min(...values);
  const max = Math.max(...values);

  let sd: number | null = null;
  let rsdPercent: number | null = null;
  if (n >= 2) {
    const variance =
      values.reduce((sum, x) => sum + (x - mean) * (x - mean), 0) / (n - 1);
    sd = Math.sqrt(variance);
    rsdPercent = Math.abs(mean) > 1e-12 ? (sd / Math.abs(mean)) * 100 : null;
  }

  return { sessionTag, unit, n, mean, sd, rsdPercent, min, max };
}

export function groupReadingsBySession(readings: LabReading[]): SessionGroup[] {
  const active = readings
    .filter((r) => !r.deletedAt)
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  const map = new Map<string, LabReading[]>();
  for (const r of active) {
    const tag = (r.sessionTag || '').trim() || 'General';
    const list = map.get(tag) ?? [];
    list.push(r);
    map.set(tag, list);
  }

  const groups: SessionGroup[] = [];
  for (const [sessionTag, list] of map.entries()) {
    const byUnit = new Map<string, number[]>();
    for (const r of list) {
      const u = r.unit || '';
      const arr = byUnit.get(u) ?? [];
      arr.push(r.value);
      byUnit.set(u, arr);
    }
    const statsByUnit: ReplicateStats[] = Array.from(byUnit.entries()).map(
      ([unit, vals]) => computeReplicateStats(vals, sessionTag, unit)
    );
    groups.push({ sessionTag, readings: list, statsByUnit });
  }

  return groups;
}

function csvCell(val: unknown): string {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function formatReadingsCsv(readings: LabReading[]): string {
  const header = [
    'timestamp_iso',
    'session_tag',
    'sample_label',
    'instrument_type',
    'value',
    'unit',
    'wavelength_nm',
    'temp_c',
    'source',
    'note',
  ].join(',');

  const rows = readings
    .filter((r) => !r.deletedAt)
    .sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
    .map((r) =>
      [
        new Date(r.timestamp).toISOString(),
        r.sessionTag || 'General',
        r.sampleLabel || '',
        r.instrumentType,
        r.value,
        r.unit,
        r.wavelengthNm ?? '',
        r.tempC ?? '',
        r.source,
        r.note || '',
      ]
        .map(csvCell)
        .join(',')
    );

  return [header, ...rows].join('\n');
}

function fmtStat(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs === 0) return '0';
  if (abs >= 1e5 || abs < 1e-3) return n.toExponential(3);
  return Number(n.toPrecision(4)).toString();
}

export function formatReadingsMarkdown(
  readings: LabReading[],
  title = 'Lab Readings'
): string {
  const active = readings
    .filter((r) => !r.deletedAt)
    .sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));

  if (active.length === 0) return `### ${title}\n\n_No readings recorded._`;

  const lines: string[] = [
    `### ${title}`,
    '',
    '| Time | Session | Sample | Instrument | Value | Aux | Source | Note |',
    '|---|---|---|---|---:|---|---|---|',
  ];

  for (const r of active) {
    const timeStr = new Date(r.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const auxParts: string[] = [];
    if (r.wavelengthNm !== null) auxParts.push(`${r.wavelengthNm} nm`);
    if (r.tempC !== null) auxParts.push(`${r.tempC} °C`);
    const safe = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');
    lines.push(
      `| ${timeStr} | ${safe(r.sessionTag || 'General')} | ${safe(r.sampleLabel || '—')} | ${safe(r.instrumentType)} | **${r.value} ${safe(r.unit)}** | ${auxParts.join(', ') || '—'} | ${r.source} | ${safe(r.note || '—')} |`
    );
  }

  const groups = groupReadingsBySession(active);
  const statLines: string[] = [];
  for (const g of groups) {
    for (const s of g.statsByUnit) {
      if (s.n >= 2 && s.sd !== null) {
        const rsd = s.rsdPercent !== null ? ` (${s.rsdPercent.toFixed(2)}% RSD)` : '';
        statLines.push(
          `- **${g.sessionTag} (${s.unit}, n=${s.n}):** ${fmtStat(s.mean)} ± ${fmtStat(s.sd)} ${s.unit}${rsd}`
        );
      }
    }
  }

  if (statLines.length > 0) {
    lines.push('', '**Replicate Summary:**', ...statLines);
  }

  return lines.join('\n');
}
