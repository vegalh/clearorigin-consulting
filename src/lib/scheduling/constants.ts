/**
 * Every generated slot starts on a consistent grid, regardless of duration.
 * Lessons are 25 minutes, so start times are offered every 30 minutes
 * (:00 and :30) — a lesson plus a 5-minute break, with no overlapping
 * start times that make a 25-minute lesson look like a 15-minute one.
 */
export const SLOT_INTERVAL_MINUTES = 30;

/** How many days into the future to generate availability for. */
export const AVAILABILITY_HORIZON_DAYS = 56;

export const MINUTE_MS = 60 * 1000;
export const SLOT_INTERVAL_MS = SLOT_INTERVAL_MINUTES * MINUTE_MS;
