import { useState } from 'react';
import { ChevronDown, FlaskConical } from 'lucide-react';
import type {
  BioStatusPill,
  BioStatusPillId,
  BioStatusTone,
} from '../engine/bioavailability_status';

interface BioavailabilityStatusStripProps {
  pills: BioStatusPill[];
}

function toneClasses(tone: BioStatusTone, expanded: boolean): string {
  const ring = expanded ? ' ring-1 ring-inset' : '';
  if (tone === 'ok') {
    return `border-[var(--bio-green-border)] bg-[var(--bio-green-soft)] text-[var(--bio-green)]${ring}`;
  }
  if (tone === 'warn') {
    return `border-[var(--bio-amber-border)] bg-[var(--bio-amber-soft)] text-[var(--bio-amber)]${ring}`;
  }
  if (tone === 'danger') {
    return `border-[var(--bio-crimson-border)] bg-[var(--bio-crimson-soft)] text-[var(--bio-crimson)]${ring}`;
  }
  return `border-[var(--line)] bg-[var(--surface-soft)] text-[var(--muted)]${ring}`;
}

function dotClass(tone: BioStatusTone): string {
  if (tone === 'ok') return 'bg-[var(--bio-green)]';
  if (tone === 'warn') return 'bg-[var(--bio-amber)]';
  if (tone === 'danger') return 'bg-[var(--bio-crimson)]';
  return 'bg-[var(--subtle)]';
}

export function BioavailabilityStatusStrip({
  pills,
}: BioavailabilityStatusStripProps) {
  const [expandedId, setExpandedId] = useState<BioStatusPillId | null>(null);
  const activePill = pills.find((p) => p.id === expandedId) ?? null;

  return (
    <section
      aria-label="Bioavailability constraint status"
      className="rounded-[22px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3.5 space-y-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] mr-1">
          <FlaskConical aria-hidden="true" strokeWidth={1.5} className="h-4 w-4 text-[var(--subtle)]" />
          <span>Constraints</span>
        </span>

        {pills.map((pill) => {
          const isOpen = expandedId === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              aria-expanded={isOpen}
              aria-controls={`bio-detail-${pill.id}`}
              onClick={() => setExpandedId(isOpen ? null : pill.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs leading-4 font-mono tabular-nums transition-colors duration-150 cursor-pointer ${toneClasses(
                pill.tone,
                isOpen
              )}`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotClass(pill.tone)}`}
              />
              <span className="text-[var(--fg)] font-sans font-medium">
                {pill.shortLabel}:
              </span>
              <span>{pill.statusText}</span>
              <ChevronDown
                aria-hidden="true"
                strokeWidth={1.5}
                className={`h-3.5 w-3.5 opacity-80 transition-transform duration-150 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          );
        })}
      </div>

      {activePill && (
        <div
          id={`bio-detail-${activePill.id}`}
          className="rounded-[16px] border border-[var(--line-strong)] bg-[var(--bg)] p-3.5 space-y-2.5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-xs font-semibold text-[var(--fg)]">
              {activePill.headline}
            </h3>
            <code className="font-mono text-[11px] text-[var(--bio-green)]">
              {activePill.formula}
            </code>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {activePill.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-[12px] border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
              >
                <div className="text-[10px] text-[var(--subtle)]">
                  {metric.label}
                </div>
                <div className="font-mono text-xs tabular-nums text-[var(--fg)] mt-0.5 truncate">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>

          <p className="text-[11px] leading-relaxed text-[var(--muted)]">
            {activePill.note}
          </p>
        </div>
      )}
    </section>
  );
}
