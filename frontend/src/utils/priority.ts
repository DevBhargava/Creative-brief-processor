import type { Priority } from "../types";

export interface PriorityInput {
  /** ISO date string (e.g. "2026-07-18"), or null/undefined if no deadline was found. */
  deadline: string | null | undefined;
  /** How many deliverables (ads, videos, posts, etc.) the request asks for. */
  numberOfAssets: number;
  /** Defaults to now. Exposed as a parameter so this function stays pure and testable. */
  referenceDate?: Date;
}

/**
 * Calculates a request's priority from two signals:
 *  - time pressure: how many days remain until the deadline
 *  - workload: how many deliverables are being asked for
 *
 * Rules of thumb:
 *  - Anything due today or tomorrow is always High, regardless of volume.
 *  - Otherwise, urgency and volume are each scored 1-3 and combined.
 *  - With no usable deadline, priority falls back to volume alone.
 */
export function calculatePriority({
  deadline,
  numberOfAssets,
  referenceDate = new Date(),
}: PriorityInput): Priority {
  const assets = Number.isFinite(numberOfAssets) && numberOfAssets > 0 ? numberOfAssets : 1;

  const deadlineDate = deadline ? new Date(deadline) : null;
  const hasValidDeadline = !!deadlineDate && !Number.isNaN(deadlineDate.getTime());

  if (!hasValidDeadline) {
    // No reliable deadline: fall back to volume only.
    return assets >= 6 ? "Medium" : "Low";
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const daysUntilDeadline = Math.ceil(
    (deadlineDate!.getTime() - referenceDate.getTime()) / msPerDay
  );

  // Overdue, due today, or due tomorrow -> always urgent.
  if (daysUntilDeadline <= 1) return "High";

  const urgencyScore = daysUntilDeadline <= 3 ? 3 : daysUntilDeadline <= 7 ? 2 : 1;
  const volumeScore = assets >= 10 ? 3 : assets >= 4 ? 2 : 1;
  const total = urgencyScore + volumeScore;

  if (total >= 5) return "High";
  if (total >= 3) return "Medium";
  return "Low";
}
