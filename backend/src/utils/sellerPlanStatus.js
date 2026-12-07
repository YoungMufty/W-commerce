/**
 * Shared Seller Subscription & Plan Expiry helpers.
 * Standard seller plan: ₦500 / month (30-day cycle).
 * Stores belonging to sellers with expired/unpaid plans are blocked until renewed.
 */

const SELLER_MONTHLY_PRICE_NGN = 500;
const SELLER_PLAN_DURATION_DAYS = 30;

function getSellerSubscriptionStatus(user, now = new Date()) {
  if (!user) {
    return {
      isActive: false,
      isExpired: true,
      hasPaidAccess: false,
      subscriptionTier: 'NONE',
      accessExpiry: null,
      daysRemaining: 0,
      monthlyPriceNgn: SELLER_MONTHLY_PRICE_NGN,
      durationDays: SELLER_PLAN_DURATION_DAYS,
    };
  }

  const role = String(user.role || '').toUpperCase();
  if (role === 'ADMIN') {
    return {
      isActive: true,
      isExpired: false,
      hasPaidAccess: true,
      subscriptionTier: user.subscriptionTier || 'ADMIN',
      accessExpiry: user.accessExpiry || null,
      daysRemaining: 365,
      monthlyPriceNgn: SELLER_MONTHLY_PRICE_NGN,
      durationDays: SELLER_PLAN_DURATION_DAYS,
    };
  }

  const expiryDate = user.accessExpiry ? new Date(user.accessExpiry) : null;
  const hasValidPaidExpiry = !expiryDate || expiryDate > now;
  const paidActive = Boolean(user.hasPaidAccess && hasValidPaidExpiry);

  const trialEnd = user.trialEndDate ? new Date(user.trialEndDate) : null;
  const trialActive = Boolean(
    user.isTrialActive &&
      String(user.trialStatus || '').toUpperCase() === 'ACTIVE' &&
      (!trialEnd || trialEnd > now)
  );

  const isActive = paidActive || trialActive;
  const effectiveExpiry = paidActive ? expiryDate : trialActive ? trialEnd : expiryDate;
  const daysRemaining =
    isActive && effectiveExpiry
      ? Math.max(0, Math.ceil((effectiveExpiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
      : 0;

  return {
    isActive,
    isExpired: !isActive,
    hasPaidAccess: paidActive,
    subscriptionTier: isActive ? user.subscriptionTier || 'MONTHLY' : 'EXPIRED',
    accessExpiry: user.accessExpiry || (trialActive ? user.trialEndDate : null) || null,
    daysRemaining,
    monthlyPriceNgn: SELLER_MONTHLY_PRICE_NGN,
    durationDays: SELLER_PLAN_DURATION_DAYS,
  };
}

function activeSellerUserWhere(now = new Date()) {
  return {
    OR: [
      { role: 'ADMIN' },
      { hasPaidAccess: true, accessExpiry: null },
      { hasPaidAccess: true, accessExpiry: { gt: now } },
      {
        isTrialActive: true,
        trialStatus: 'ACTIVE',
        OR: [{ trialEndDate: null }, { trialEndDate: { gt: now } }],
      },
    ],
  };
}

module.exports = {
  SELLER_MONTHLY_PRICE_NGN,
  SELLER_PLAN_DURATION_DAYS,
  getSellerSubscriptionStatus,
  activeSellerUserWhere,
};
