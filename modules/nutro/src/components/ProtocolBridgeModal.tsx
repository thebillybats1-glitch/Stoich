import { useEffect, useState } from 'react';
import { Check, ClipboardCheck, X } from 'lucide-react';
import type { DerivedProtocolRule } from '../engine/protocol_rules';
import type { ProtocolHabitRule } from '../storage/hostBridge';

interface ProtocolBridgeModalProps {
  isOpen: boolean;
  derivedRules: DerivedProtocolRule[];
  onConfirm: (selectedRules: ProtocolHabitRule[]) => void;
  onClose: () => void;
}

export function ProtocolBridgeModal({
  isOpen,
  derivedRules,
  onConfirm,
  onClose,
}: ProtocolBridgeModalProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isOpen) return;
    setSelectedIds(
      new Set(
        derivedRules.filter((d) => d.recommended).map((d) => d.rule.id)
      )
    );
  }, [isOpen, derivedRules]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleRule = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedCount = derivedRules.filter((d) =>
    selectedIds.has(d.rule.id)
  ).length;

  const handleSave = () => {
    const picked = derivedRules
      .filter((d) => selectedIds.has(d.rule.id))
      .map((d) => d.rule);
    if (picked.length === 0) return;
    onConfirm(picked);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="protocol-bridge-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-3"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-[24px] border border-[var(--line-strong)] bg-[var(--surface)] p-5 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--bio-green)]">
              <ClipboardCheck aria-hidden="true" className="h-4 w-4" />
              <span>Solver → Protocol Bridge</span>
            </div>
            <h2
              id="protocol-bridge-title"
              className="text-base font-semibold text-[var(--fg)]"
            >
              Save Biochemistry Rules to Protocol
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Upserts selected rules into <strong>Protocol → Habits</strong> using deterministic IDs so re-saving updates without duplicates.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface-soft)] text-[var(--muted)] hover:text-[var(--fg)] cursor-pointer shrink-0"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {derivedRules.length === 0 ? (
          <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 text-xs text-[var(--muted)] text-center">
            No extra biochemical adherence rules apply to the current settings.
          </div>
        ) : (
          <div className="space-y-2 max-h-[52vh] overflow-y-auto pr-0.5">
            {derivedRules.map(({ rule, rationale }) => {
              const checked = selectedIds.has(rule.id);
              return (
                <button
                  key={rule.id}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggleRule(rule.id)}
                  className={`w-full text-left rounded-[16px] border p-3.5 transition-colors duration-150 cursor-pointer flex items-start gap-3 ${
                    checked
                      ? 'border-[var(--bio-green-border)] bg-[var(--bio-green-soft)]'
                      : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-md border shrink-0 ${
                      checked
                        ? 'border-[var(--bio-green)] bg-[var(--bio-green)] text-[var(--on-green)]'
                        : 'border-[var(--line-strong)] bg-[var(--surface)]'
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--fg)]">
                        {rule.name}
                      </span>
                    </div>
                    <p className="text-[11px] leading-snug text-[var(--muted)]">
                      {rationale}
                    </p>
                    <div className="font-mono text-[10px] text-[var(--subtle)]">
                      id: {rule.id}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-full border border-[var(--line)] bg-[var(--surface-soft)] px-4 text-xs font-medium text-[var(--muted)] hover:text-[var(--fg)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={handleSave}
            className="btn-bio-primary h-9 rounded-full px-4 text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Save {selectedCount} {selectedCount === 1 ? 'Rule' : 'Rules'} to Protocol
          </button>
        </div>
      </div>
    </div>
  );
}
