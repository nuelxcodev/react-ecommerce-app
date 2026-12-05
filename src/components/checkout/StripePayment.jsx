/* eslint-disable react/prop-types */
import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { LuLock } from "react-icons/lu";
import { money } from "../../lib/format";
import Spinner from "../ui/Spinner";

// Publishable keys are safe to expose. Set VITE_STRIPE_PUBLIC_KEY; the fallback is the test key the project already shipped with.
const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLIC_KEY ||
    "pk_test_51OnjLOGCknDHbRO0MqNNpOjnETiX8PHh5MbVd7VeofJQQDr9p3quNWqLpkkP1h1npjBsvq8hhIVnpMT4erEQP8uA00gHcD4PV3"
);

const appearance = {
  theme: "flat",
  variables: { colorPrimary: "#101d38", colorText: "#101d38", colorBackground: "#ffffff", fontFamily: "DM Sans, system-ui, sans-serif", borderRadius: "12px", spacingUnit: "4px" },
  rules: { ".Input": { border: "1px solid #eadfd4", boxShadow: "none" }, ".Input:focus": { border: "1px solid #101d38", boxShadow: "none" } },
};

function Form({ total, onSuccess, onError }) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || busy) return; // busy guard prevents double charges
    setBusy(true);
    try {
      const { error, paymentIntent } = await stripe.confirmPayment({ elements, redirect: "if_required" });
      if (error) onError(error.message || "Your payment couldn't be completed.");
      else if (paymentIntent?.status === "succeeded") await onSuccess(paymentIntent);
      else onError("Your payment is still processing. Please check your email shortly.");
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      <PaymentElement />
      <button type="submit" disabled={!stripe || busy} className="btn btn-primary w-full">
        {busy ? <Spinner light className="h-4 w-4" /> : <LuLock size={15} />} {busy ? "Processing…" : `Pay ${money(total)}`}
      </button>
      <p className="text-center text-xs text-ink-muted">Payments are encrypted and processed securely by Stripe.</p>
    </form>
  );
}

// key={clientSecret}: Elements must be remounted whenever the intent changes
export default function StripePayment({ clientSecret, total, onSuccess, onError }) {
  return (
    <Elements key={clientSecret} stripe={stripePromise} options={{ clientSecret, appearance }}>
      <Form total={total} onSuccess={onSuccess} onError={onError} />
    </Elements>
  );
}
