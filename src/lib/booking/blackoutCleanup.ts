import { STUDIO_TIMEZONE } from "@/lib/timezone";

export { STUDIO_TIMEZONE };

export type BlackoutBlockLike = {
  start?: Date | string | null;
  end?: Date | string | null;
};

function toValidDate(value: Date | string | null | undefined): Date | null {
  if (value == null || value === "") return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * A blackout is fully ended only when it has a real end instant that is at or
 * before `now`. Comparison is on absolute time; `now` is the current instant,
 * which is the same moment in America/Edmonton as anywhere else.
 *
 * Open-ended or unreadable blocks are treated as still applying.
 */
export function isBlackoutFullyEnded(block: BlackoutBlockLike, now: Date = new Date()): boolean {
  const end = toValidDate(block.end);
  if (!end) return false;

  const start = toValidDate(block.start);
  // Refuse to treat inverted/corrupt ranges as safely past.
  if (start && start.getTime() > end.getTime()) return false;
  if (start && start.getTime() > now.getTime()) return false;

  return end.getTime() <= now.getTime();
}

export function isActiveBlackoutBlock(block: BlackoutBlockLike, now: Date = new Date()): boolean {
  return !isBlackoutFullyEnded(block, now);
}

export function filterActiveBlackoutBlocks<T extends BlackoutBlockLike>(
  blocks: T[],
  now: Date = new Date()
): T[] {
  return blocks.filter((block) => isActiveBlackoutBlock(block, now));
}

/**
 * Mongo filter that deletes only CalendarBlock documents whose start and end
 * are real dates and both lie at or before `now`. Missing/open-ended ends,
 * future blocks, and in-progress blocks are left untouched.
 */
export function pastBlackoutDeleteFilter(now: Date = new Date()) {
  return {
    start: { $type: "date" as const, $lte: now },
    end: { $type: "date" as const, $lte: now },
  };
}

/** Active means the block has not fully ended. Open-ended rows stay visible. */
export function activeBlackoutFindFilter(now: Date = new Date(), futureLimit?: Date) {
  const filter: Record<string, unknown> = {
    $or: [{ end: { $gt: now } }, { end: null }, { end: { $exists: false } }],
  };
  if (futureLimit) {
    filter.start = { $lt: futureLimit };
  }
  return filter;
}
