import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { m } from "framer-motion";
import { LuArrowLeft, LuCheck, LuX } from "react-icons/lu";
import { toast } from "react-toastify";
import { useAuth } from "../context/Auth";
import { useShopConfig } from "../context/Data";
import { useCart } from "../context/Store";
import { useDocumentTitle } from "../hooks";
import { api, errorMessage } from "../lib/api";
import { money, orderNumber, shippingFor } from "../lib/format";
import { productThumb } from "../lib/images";
import { site } from "../config/site";
import StripePayment from "../components/checkout/StripePayment";
import SmartImage from "../components/ui/SmartImage";
import Spinner from "../components/ui/Spinner";

const Field = ({ label, error, children }) => (
  <div><label className="label">{label}</label>{children}{error && <p role="alert" className="mt-1 text-xs text-wine">{error.message}</p>}</div>
);

function Steps({ step }) {
  const steps = ["Shipping", "Payment", "Confirmation"];
  const idx = { shipping: 0, payment: 1, done: 2 }[step] ?? 1;
  return (
    <ol className="mb-10 flex items-center gap-3 text-[11px] uppercase tracking-wide2">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-3">
          <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] ${i <= idx ? "bg-ink text-ivory" : "bg-sand text-ink-muted"}`}>{i < idx ? <LuCheck size={13} /> : i + 1}</span>
          <span className={i <= idx ? "text-ink" : "text-ink-muted"}>{s}</span>
          {i < steps.length - 1 && <span className="h-px w-6 bg-sand sm:w-12" />}
        </li>
      ))}
    </ol>
  );
}

function Summary({ items, pricing }) {
  return (
    <aside className="h-fit bg-bone p-7 lg:sticky lg:top-28">
      <h2 className="font-display text-3xl">Your order</h2>
      <ul className="mt-6 divide-y divide-sand">
        {items.map((i) => (
          <li key={i._id} className="flex items-center gap-4 py-4">
            <span className="relative card-surface h-16 w-14 shrink-0 bg-ivory"><SmartImage src={productThumb(i)} alt="" blend className="h-full w-full object-contain p-1" /><span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] text-ivory">{i.quantity}</span></span>
            <span className="min-w-0 flex-1 truncate font-display text-lg">{i.name}</span>
            <span className="text-sm">{money(i.price * i.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-2.5 border-t border-sand pt-5 text-sm">
        <div className="flex justify-between"><dt className="text-ink-muted">Subtotal</dt><dd>{money(pricing.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-ink-muted">Shipping</dt><dd>{pricing.shippingFee ? money(pricing.shippingFee) : "Complimentary"}</dd></div>
        <div className="flex items-baseline justify-between border-t border-sand pt-4"><dt className="text-[11px] uppercase tracking-wide2">Total</dt><dd className="font-display text-3xl">{money(pricing.total)}</dd></div>
      </dl>
    </aside>
  );
}

export default function Checkout() {
  useDocumentTitle("Checkout");
  const { user } = useAuth();
  const shop = useShopConfig();
  const { items, subtotal, clear } = useCart();
  const [step, setStep] = useState("shipping"); // shipping | payment | done
  const [session, setSession] = useState(null);
  const [order, setOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [payError, setPayError] = useState("");
  const [serverError, setServerError] = useState("");
  const [paidSnapshot, setPaidSnapshot] = useState([]);
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { country: site.shippingCountries[0] } });

  if (items.length === 0 && step !== "done") return <Navigate to="/cart" replace />;

  const localShipping = shippingFor(subtotal, shop);
  const pricing = session?.pricing || { subtotal, shippingFee: localShipping, total: subtotal + localShipping };

  const onShipping = async (address) => {
    setServerError("");
    setSubmitting(true);
    try {
      const { data } = await api.post("/checkout", { items: items.map((i) => ({ id: i._id, quantity: i.quantity })), shipping: address });
      setSession(data);
      setStep("payment");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setServerError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const onPaid = async () => {
    setPaidSnapshot(items);
    let confirmed = null;
    try {
      confirmed = (await api.post("/orders/confirm", { orderId: session.orderId })).data.order;
    } catch {
      toast("Payment received — your order is being finalised.", { className: "nm-toast" }); // the Stripe webhook completes it
    }
    setOrder(confirmed);
    clear();
    setStep("done");
    window.scrollTo({ top: 0 });
  };

  if (step === "done") {
    return (
      <div className="container-x grid min-h-[70vh] place-items-center py-16 text-center">
        <m.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-lg">
          <m.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gold/15 text-gold-dark"><LuCheck size={38} /></m.span>
          <p className="eyebrow mt-8">Order confirmed</p>
          <h1 className="mt-3 font-display text-5xl">Thank you.</h1>
          <p className="mt-5 text-sm leading-relaxed text-ink-muted">
            {order ? <>Your order <strong className="text-ink">#{order.number || orderNumber(order.id)}</strong> is confirmed.</> : "Your payment was received."} A confirmation will be sent to <strong className="text-ink">{user?.email}</strong>.
          </p>
          {paidSnapshot.length > 0 && <p className="mt-2 text-sm text-ink-muted">{paidSnapshot.reduce((n, i) => n + i.quantity, 0)} item(s) · {money(order?.total ?? pricing.total)}</p>}
          <div className="mt-10 flex flex-wrap justify-center gap-3"><Link to="/account" className="btn btn-outline">View my orders</Link><Link to="/shop" className="btn btn-primary">Continue shopping</Link></div>
        </m.div>
      </div>
    );
  }

  return (
    <div className="container-x py-12 md:py-16">
      <h1 className="font-display text-5xl md:text-6xl">Checkout</h1>
      <div className="mt-8"><Steps step={step} /></div>

      <div className="grid gap-12 lg:grid-cols-[1fr_420px]">
        <div>
          {step === "shipping" && (
            <form onSubmit={handleSubmit(onShipping)} className="space-y-7" noValidate>
              <h2 className="font-display text-3xl">Shipping details</h2>
              <Field label="Country" error={errors.country}>
                <select className="field" {...register("country", { required: "Country is required" })}>{site.shippingCountries.map((c) => <option key={c}>{c}</option>)}</select>
              </Field>
              <div className="grid gap-7 sm:grid-cols-2">
                <Field label="First name" error={errors.firstName}><input className="field" autoComplete="given-name" {...register("firstName", { required: "First name is required" })} /></Field>
                <Field label="Last name" error={errors.lastName}><input className="field" autoComplete="family-name" {...register("lastName", { required: "Last name is required" })} /></Field>
              </div>
              <Field label="Phone (for the courier)" error={errors.phone}><input className="field" type="tel" autoComplete="tel" {...register("phone", { required: "A phone number is required", minLength: { value: 7, message: "Enter a valid phone number" } })} /></Field>
              <Field label="Address" error={errors.address}><input className="field" autoComplete="street-address" {...register("address", { required: "Address is required" })} /></Field>
              <div className="grid gap-7 sm:grid-cols-3">
                <Field label="City" error={errors.city}><input className="field" autoComplete="address-level2" {...register("city", { required: "City is required" })} /></Field>
                <Field label="State / Region" error={errors.state}><input className="field" autoComplete="address-level1" {...register("state", { required: "State is required" })} /></Field>
                <Field label="Postal code" error={errors.zipCode}><input className="field" autoComplete="postal-code" {...register("zipCode", { required: "Postal code is required" })} /></Field>
              </div>
              {serverError && <p role="alert" className="border border-wine/30 bg-wine/5 p-4 text-sm text-wine">{serverError}</p>}
              <div className="flex flex-wrap items-center gap-6 pt-2">
                <button disabled={submitting} className="btn btn-primary">{submitting ? <Spinner light className="h-4 w-4" /> : null} Continue to payment</button>
                <Link to="/cart" className="link-underline inline-flex items-center gap-2 text-[12px] uppercase tracking-wide2"><LuArrowLeft size={15} /> Back to bag</Link>
              </div>
            </form>
          )}

          {step === "payment" && session && (
            <div>
              <h2 className="font-display text-3xl">Payment</h2>
              <p className="mt-2 text-sm text-ink-muted">All transactions are secure and encrypted.</p>
              {payError && (
                <m.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} role="alert" className="mt-6 flex items-start gap-3 border border-wine/30 bg-wine/5 p-4 text-sm text-wine"><LuX size={18} className="mt-0.5 shrink-0" /> <span>{payError} Please try again.</span></m.div>
              )}
              <div className="mt-8">
                <StripePayment clientSecret={session.clientSecret} total={pricing.total} onSuccess={onPaid} onError={(msg) => { setPayError(msg); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
              </div>
              <button onClick={() => { setStep("shipping"); setPayError(""); }} className="link-underline mt-8 inline-flex items-center gap-2 text-[12px] uppercase tracking-wide2"><LuArrowLeft size={15} /> Edit shipping</button>
            </div>
          )}
        </div>
        <Summary items={items} pricing={pricing} />
      </div>
    </div>
  );
}
