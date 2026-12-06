import { useState } from 'react';
import type { AppData, Student } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { RewardsRules } from '@/components/booking/RewardsRules';
import { formatMoney, hasPaidPurchase, loyaltyProgress, referralCodeFor } from '@/lib/checkout';
import { rewardsPolicy } from '@/config/rewardsPolicy';
import { useI18n } from '@/i18n/useI18n';

/** A student's cumulative spend, progress to the next free lesson, and referral code. */
export function RewardsCard({ data, student }: { data: AppData; student: Student }) {
  const { m } = useI18n();
  const [copied, setCopied] = useState(false);
  const progress = loyaltyProgress(data, student.id);
  const money = (amountMinor: number) => formatMoney({ amountMinor, currency: rewardsPolicy.currency });
  const codeActive = hasPaidPurchase(data, student.id);
  const code = referralCodeFor(student.id);
  const shareLink = `${window.location.origin}${import.meta.env.BASE_URL}login?ref=${code}`;
  const referred = data.students.filter((s) => s.referredByStudentId === student.id).length;
  const vouchers = data.packageBalances.filter((b) => b.studentId === student.id && b.source === 'referral_reward').length;
  const stepProgress = (progress.spendMinor % rewardsPolicy.loyaltyStepMinor) / rewardsPolicy.loyaltyStepMinor;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the link is still visible to copy by hand.
    }
  };

  return (
    <Card>
      <h2 className="text-xs font-semibold uppercase tracking-wide text-co-sage-dark">{m.rewards.title}</h2>

      <div className="mt-4">
        <p className="text-xs text-co-muted">{m.rewards.spend}</p>
        <p className="font-serif text-2xl font-medium text-co-ink" data-testid="cumulative-spend">
          {money(progress.spendMinor)}
        </p>
        <div
          className="mt-2 h-2 w-full overflow-hidden rounded-full bg-co-line"
          role="progressbar"
          aria-label={m.rewards.toNext(money(progress.toNextMinor))}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(stepProgress * 100)}
        >
          <div className="h-full rounded-full bg-co-orange-dark" style={{ width: `${stepProgress * 100}%` }} />
        </div>
        <p className="mt-2 text-xs text-co-muted">
          {m.rewards.toNext(money(progress.toNextMinor))} · {m.rewards.earned(progress.earned)}
        </p>
      </div>

      <div className="mt-6 border-t border-co-line pt-4">
        <p className="text-xs text-co-muted">{m.rewards.yourCode}</p>
        {codeActive ? (
          <>
            <p className="mt-1 font-mono text-lg font-semibold tracking-wider text-co-ink" data-testid="referral-code">
              {code}
            </p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                readOnly
                aria-label={m.rewards.shareLink}
                value={shareLink}
                onFocus={(e) => e.currentTarget.select()}
                className="min-w-0 flex-1 rounded-co-sm border border-co-line bg-co-bg px-3 py-2 text-xs text-co-muted"
              />
              <Button variant="outline" size="sm" onClick={copy}>
                {copied ? m.rewards.copied : m.rewards.copy}
              </Button>
            </div>
            <p className="mt-2 text-xs text-co-muted">
              {m.rewards.referredCount(referred)} · {m.rewards.vouchers(vouchers)}
            </p>
          </>
        ) : (
          <p className="mt-1 text-sm text-co-muted">{m.rewards.codeLocked}</p>
        )}
        {student.referredByStudentId && <p className="mt-2 text-xs text-co-muted">{m.rewards.referredBy}</p>}
      </div>

      <div className="mt-6 border-t border-co-line pt-4">
        <RewardsRules compact />
      </div>
    </Card>
  );
}
