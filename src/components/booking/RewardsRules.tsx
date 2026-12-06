import { Gift, Users } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useI18n } from '@/i18n/useI18n';

/** The loyalty and referral rules, as shown on Courses & Pricing and in Account settings. */
export function RewardsRules({ headingId, compact = false }: { headingId?: string; compact?: boolean }) {
  const { m } = useI18n();
  // Inside another card (Account settings) the two rules are plain blocks, not nested cards.
  const Block = compact ? 'div' : Card;
  return (
    <div>
      {!compact && (
        <h2 id={headingId} className="font-serif text-xl font-medium tracking-tight text-co-ink sm:text-2xl">
          {m.rewards.rulesTitle}
        </h2>
      )}
      <div className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${compact ? '' : 'mt-5'}`}>
        <Block className="flex gap-3">
          <Gift className="mt-0.5 h-5 w-5 shrink-0 text-co-orange-dark" aria-hidden="true" />
          <div>
            <h3 className="font-medium text-co-ink">{m.rewards.loyaltyTitle}</h3>
            <p className="mt-1 text-sm leading-relaxed text-co-muted">{m.rewards.loyaltyBody}</p>
          </div>
        </Block>
        <Block className="flex gap-3">
          <Users className="mt-0.5 h-5 w-5 shrink-0 text-co-orange-dark" aria-hidden="true" />
          <div>
            <h3 className="font-medium text-co-ink">{m.rewards.referralTitle}</h3>
            <p className="mt-1 text-sm leading-relaxed text-co-muted">{m.rewards.referralBody}</p>
          </div>
        </Block>
      </div>
      <div className="mt-3 text-xs text-co-muted">
        <p className="font-medium text-co-ink">{m.rewards.fineTitle}</p>
        <ul className="mt-1 list-disc space-y-0.5 pl-4">
          {m.rewards.fine.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
