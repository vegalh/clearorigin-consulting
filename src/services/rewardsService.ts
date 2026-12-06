import type { AppData, PackageCreditBalance } from '@/types';
import { rewardsPolicy as defaultPolicy, type RewardsPolicy } from '@/config/rewardsPolicy';
import { creditSource, cumulativeSpendMinor, hasPaidPurchase } from '@/lib/checkout/rewards';

/**
 * Grants rewards a student has earned and not yet received. Run after every
 * successful payment. Idempotent: rewards already granted are counted, so
 * re-running never grants twice. Rewards are never taken back if spend later
 * drops (e.g. a refund); the spend total simply has to climb past the next
 * step again before another free lesson is granted.
 */
export function grantEarnedRewards(data: AppData, studentId: string, now: Date, policy: RewardsPolicy = defaultPolicy): AppData {
  const added: PackageCreditBalance[] = [];
  const nowIso = now.toISOString();
  const rewardCredit = (owner: string, source: 'loyalty_reward' | 'referral_reward', referredStudentId?: string): PackageCreditBalance => ({
    id: crypto.randomUUID(),
    studentId: owner,
    packageCourseId: policy.rewardCourseId,
    orderId: '',
    source,
    redeemsCourseIds: [policy.rewardCourseId],
    referredStudentId,
    totalCredits: 1,
    redemptions: [],
    purchasedAt: nowIso,
  });

  // 1. One free lesson for every full step of the student's own spend.
  const spend = cumulativeSpendMinor(data, studentId, policy);
  const earned = Math.floor(spend / policy.loyaltyStepMinor);
  const alreadyGranted = data.packageBalances.filter((b) => b.studentId === studentId && creditSource(b) === 'loyalty_reward').length;
  for (let i = alreadyGranted; i < earned; i += 1) added.push(rewardCredit(studentId, 'loyalty_reward'));

  // 2. A voucher for whoever referred this student, once they reach the threshold.
  const referrerId = data.students.find((s) => s.id === studentId)?.referredByStudentId;
  if (
    referrerId &&
    referrerId !== studentId &&
    spend >= policy.referralThresholdMinor &&
    hasPaidPurchase(data, referrerId) &&
    !data.packageBalances.some((b) => b.studentId === referrerId && b.referredStudentId === studentId)
  ) {
    added.push(rewardCredit(referrerId, 'referral_reward', studentId));
  }

  return added.length ? { ...data, packageBalances: [...data.packageBalances, ...added] } : data;
}
