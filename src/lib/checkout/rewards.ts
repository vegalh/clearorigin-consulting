import type { AppData, Course, CreditSource, PackageCreditBalance } from '@/types';
import { rewardsPolicy as defaultPolicy, type RewardsPolicy } from '@/config/rewardsPolicy';
import { blocksSlot } from '@/lib/scheduling/blocking';

/**
 * Pure reward/eligibility rules over AppData (no side effects). Granting
 * rewards lives in services/rewardsService.ts.
 */

type SpendData = Pick<AppData, 'orders' | 'bookings'>;

/**
 * What a student has actually spent: paid orders in the policy currency.
 * Orders that were refunded or are under refund review never count, and
 * neither does a single-lesson order whose lesson was cancelled.
 */
export function cumulativeSpendMinor(data: SpendData, studentId: string, policy: RewardsPolicy = defaultPolicy): number {
  return data.orders
    .filter((o) => o.studentId === studentId && o.status === 'paid' && o.amount.currency === policy.currency)
    .filter((o) => o.kind === 'package' || data.bookings.find((b) => b.id === o.bookingId)?.status !== 'cancelled')
    .reduce((sum, o) => sum + o.amount.amountMinor, 0);
}

/** "Completed their first paid purchase" — the condition for a referral code to be active. */
export function hasPaidPurchase(data: Pick<AppData, 'orders'>, studentId: string): boolean {
  return data.orders.some((o) => o.studentId === studentId && o.status === 'paid');
}

export interface LoyaltyProgress {
  spendMinor: number;
  /** Free lessons earned so far (one per full step). */
  earned: number;
  /** Spend still needed for the next free lesson. */
  toNextMinor: number;
}

export function loyaltyProgress(data: SpendData, studentId: string, policy: RewardsPolicy = defaultPolicy): LoyaltyProgress {
  const spendMinor = cumulativeSpendMinor(data, studentId, policy);
  const earned = Math.floor(spendMinor / policy.loyaltyStepMinor);
  return { spendMinor, earned, toNextMinor: (earned + 1) * policy.loyaltyStepMinor - spendMinor };
}

/** Stable, shareable code derived from the student id (FNV-1a → base 36), e.g. "CO-K3P9QZ". */
export function referralCodeFor(studentId: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < studentId.length; i += 1) {
    hash ^= studentId.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `CO-${hash.toString(36).toUpperCase().padStart(6, '0').slice(-6)}`;
}

export function normalizeReferralCode(code: string): string {
  const compact = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  return compact.startsWith('CO') ? `CO-${compact.slice(2)}` : `CO-${compact}`;
}

export function findStudentIdByReferralCode(data: Pick<AppData, 'students'>, code: string): string | undefined {
  const wanted = normalizeReferralCode(code);
  return data.students.find((s) => referralCodeFor(s.id) === wanted)?.id;
}

/**
 * Has this student already used their one trial? A trial counts once it was
 * confirmed (even if later cancelled), or while a checkout for one is still
 * holding a slot.
 */
export function hasUsedTrial(data: Pick<AppData, 'bookings' | 'courses'>, studentId: string, now: Date): boolean {
  const limited = new Set(data.courses.filter((c) => c.limitOnePerStudent).map((c) => c.id));
  return data.bookings.some((b) => {
    if (b.studentId !== studentId || !b.courseId || !limited.has(b.courseId)) return false;
    if (b.status === 'confirmed' || b.status === 'completed') return true;
    if (b.status === 'cancelled') return !!b.confirmedAt;
    return (b.status === 'held' || b.status === 'pending_payment') && blocksSlot(b, now);
  });
}

export function creditSource(balance: PackageCreditBalance): CreditSource {
  return balance.source ?? 'purchase';
}

/** Lesson courses one credit from this balance can book. */
export function redeemableCourseIds(balance: PackageCreditBalance, courses: Course[]): string[] {
  if (balance.redeemsCourseIds) return balance.redeemsCourseIds;
  return courses.find((c) => c.id === balance.packageCourseId)?.redeemsCourseIds ?? [];
}
