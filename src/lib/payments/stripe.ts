import Stripe from "stripe";
import { config } from "@/lib/config";
import { isProductionRuntime } from "@/lib/runtimeEnv";

let stripeClient: Stripe | null = null;
let warnedTestKeyInProduction = false;

export function getStripe() {
  if (!config.stripeSecretKey) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }
  if (!stripeClient) {
    stripeClient = new Stripe(config.stripeSecretKey);
  }
  return stripeClient;
}

export function isStripeConfigured() {
  return Boolean(config.stripeSecretKey);
}

export function isStripeTestKey(secretKey: string = config.stripeSecretKey): boolean {
  return secretKey.startsWith("sk_test_");
}

export function isStripeTestKeyInProduction(
  host?: string | null,
  secretKey: string = config.stripeSecretKey,
): boolean {
  return Boolean(secretKey) && isStripeTestKey(secretKey) && isProductionRuntime(host);
}

export function warnIfTestStripeInProduction(req?: Request): boolean {
  const rawHost =
    req?.headers.get("x-forwarded-host") || req?.headers.get("host") || null;
  const host = rawHost ? rawHost.split(",")[0]?.trim() || null : null;
  const misconfigured = isStripeTestKeyInProduction(host);
  if (misconfigured && !warnedTestKeyInProduction) {
    warnedTestKeyInProduction = true;
    console.error(
      "[Stripe Config Warning]: STRIPE_SECRET_KEY is a test-mode key (sk_test_) in production runtime! Real customer cards will be rejected by Stripe Checkout.",
    );
  }
  return misconfigured;
}
