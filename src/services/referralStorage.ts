/** A referral code from a shared `?ref=` link, remembered in this browser until the visitor creates an account. */
export const REFERRAL_STORAGE_KEY = 'clearorigin-booking-prototype:referral';

/** Remember a referral code from a shared link until the visitor creates an account. */
export function rememberReferralCode(code: string) {
  try {
    window.localStorage.setItem(REFERRAL_STORAGE_KEY, code.trim());
  } catch {
    // best effort
  }
}

export function pendingReferralCode(): string | null {
  try {
    return window.localStorage.getItem(REFERRAL_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function clearPendingReferral() {
  try {
    window.localStorage.removeItem(REFERRAL_STORAGE_KEY);
  } catch {
    // best effort
  }
}
