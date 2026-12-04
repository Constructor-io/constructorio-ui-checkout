import type * as StripeJs from '@stripe/stripe-js';

import type { CheckoutStripeUiMode } from '@src/types';

const CHECKOUT_FORM_BETA = 'custom_checkout_payment_form_1';

// Loaded on first use, so sites without the Stripe step need no @stripe/stripe-js.
// The try block makes webpack warn, not fail, when the package is missing.
async function loadStripe(
  publishableKey: string,
  options?: StripeJs.StripeConstructorOptions
): Promise<StripeJs.Stripe | null> {
  let stripeJs: typeof StripeJs;
  try {
    stripeJs = await import('@stripe/stripe-js');
  } catch {
    throw new Error(
      'CioStripePaymentStep needs @stripe/stripe-js. Install it to use the Stripe step.'
    );
  }
  return stripeJs.loadStripe(publishableKey, options);
}

class StripeLoader {
  private readonly stripeInstances = new Map<
    string,
    Promise<StripeJs.Stripe | null>
  >();

  getStripe(
    publishableKey: string,
    uiMode: CheckoutStripeUiMode = 'form'
  ): Promise<StripeJs.Stripe | null> {
    const cacheKey = `${publishableKey}:${uiMode}`;
    const existing = this.stripeInstances.get(cacheKey);
    if (existing) {
      return existing;
    }

    const options =
      uiMode === 'form' ? { betas: [CHECKOUT_FORM_BETA] } : undefined;
    const stripePromise = loadStripe(publishableKey, options);
    this.stripeInstances.set(cacheKey, stripePromise);
    return stripePromise;
  }

  clearStripe(
    publishableKey: string,
    uiMode: CheckoutStripeUiMode = 'form'
  ): void {
    this.stripeInstances.delete(`${publishableKey}:${uiMode}`);
  }

  clearAll(): void {
    this.stripeInstances.clear();
  }
}

const stripeLoader = new StripeLoader();
export default stripeLoader;
