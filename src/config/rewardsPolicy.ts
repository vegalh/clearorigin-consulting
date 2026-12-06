import type { CurrencyCode } from '@/types';

/**
 * Loyalty and referral rules (ClearOrigin, December 2026):
 *
 * - Cumulative spend: every full $100 a student actually spends earns one free
 *   25-minute lesson.
 * - Referrals: once an existing customer has completed their first paid
 *   purchase, their referral code becomes active. When a student who signed up
 *   with that code reaches $100 of actual spend, the referrer receives one
 *   lesson voucher worth $14.99 (one 25-minute lesson). One voucher per
 *   referred student.
 * - Rewards cannot be exchanged for cash or resold/transferred.
 * - Refunded or cancelled orders do not count toward cumulative spend.
 */
export interface RewardsPolicy {
  /** Spend is counted in this currency only (the catalog is priced in USD). */
  currency: CurrencyCode;
  /** One free lesson for every full step of cumulative spend. */
  loyaltyStepMinor: number;
  /** Referred student's cumulative spend that earns the referrer a voucher. */
  referralThresholdMinor: number;
  /** The lesson a reward credit books. */
  rewardCourseId: string;
  /** Face value of a referral voucher (= one single lesson). */
  voucherValueMinor: number;
}

export const rewardsPolicy: RewardsPolicy = {
  currency: 'USD',
  loyaltyStepMinor: 10000,
  referralThresholdMinor: 10000,
  rewardCourseId: 'lesson-25',
  voucherValueMinor: 1499,
};
