// Subscription tier configuration
// NOTE: Replace these with your actual Stripe price IDs from your Stripe dashboard
export const SUBSCRIPTION_TIERS = {
  gold: {
    name: 'Gold Membership',
    price_id: 'price_gold_monthly', // Replace with actual Stripe price ID
    price: 4.99,
    currency: 'USD',
    interval: 'month',
    features: [
      '10-minute early access to Flash Gifts',
      '2x Karma boost on all activities',
      'Priority support',
      'Exclusive Gold badge',
      'Ad-free experience',
    ],
  },
} as const;

export type SubscriptionTier = 'free' | 'gold' | 'platinum';

export function getSubscriptionBenefits(tier: SubscriptionTier) {
  switch (tier) {
    case 'gold':
      return {
        karmaMultiplier: 2,
        flashGiftEarlyAccess: 10, // minutes
        prioritySupport: true,
        adFree: true,
      };
    case 'platinum':
      return {
        karmaMultiplier: 3,
        flashGiftEarlyAccess: 15,
        prioritySupport: true,
        adFree: true,
      };
    default:
      return {
        karmaMultiplier: 1,
        flashGiftEarlyAccess: 0,
        prioritySupport: false,
        adFree: false,
      };
  }
}
