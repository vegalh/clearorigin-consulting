import { useEffect } from 'react';
import { Outlet, useSearchParams } from 'react-router-dom';
import { rememberReferralCode } from '@/services/referralStorage';
import { Header } from './Header';
import { Footer } from './Footer';

export function Layout() {
  const [params] = useSearchParams();
  const ref = params.get('ref');
  // A shared referral link (?ref=CODE) is remembered until the visitor creates an account.
  useEffect(() => {
    if (ref) rememberReferralCode(ref);
  }, [ref]);

  return (
    <div className="flex min-h-screen flex-col bg-co-bg">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
