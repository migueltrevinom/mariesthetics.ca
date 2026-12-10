"use client";

import { formatCad } from "@/lib/money";

type Copy = {
  title: string;
  offHint: string;
  onHint: string;
  save: string;
  expiry: string;
  promoBlocked?: string;
};

/**
 * Optional add-on. A native checkbox keeps keyboard, screen reader, and hit-target behavior.
 * The `switch` attribute is Safari-only, so this stays a checkbox.
 */
export function PrepaidFillToggle({
  id,
  checked,
  onChange,
  fillName,
  listTotalCents,
  bundlePriceCents,
  savingsCents,
  promoBlocked = false,
  copy,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  fillName: string;
  listTotalCents: number;
  bundlePriceCents: number;
  savingsCents: number;
  promoBlocked?: boolean;
  copy: Copy;
}) {
  const detailId = `${id}-detail`;
  return (
    <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--background)] has-[:checked]:border-[#c8a86b] has-[:checked]:bg-[#c8a86b]/10">
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 p-3.5 sm:p-4 min-h-11">
        <input
          id={id}
          name={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-describedby={detailId}
          className="mt-0.5 size-5 shrink-0 accent-[#c8a86b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a86b]"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-[var(--ink)] text-balance">{copy.title}</span>
          <span id={detailId}>
            <span className="mt-0.5 block text-xs text-[var(--ink-soft)]">{copy.expiry}</span>
            <span className="mt-1 block text-xs text-[var(--ink-soft)] text-pretty">
              {fillName}
              {" · "}
              {checked ? copy.onHint : copy.offHint}
            </span>
          </span>
          <span className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
            <span className="text-[var(--ink-faint)] line-through">{formatCad(listTotalCents)}</span>
            <span className="font-bold text-[var(--ink)]">{formatCad(bundlePriceCents)}</span>
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {copy.save} {formatCad(savingsCents)}
            </span>
          </span>
          {checked && promoBlocked && copy.promoBlocked ? (
            <span className="mt-2 block text-xs text-[var(--ink-soft)]">{copy.promoBlocked}</span>
          ) : null}
        </span>
      </label>
    </div>
  );
}
