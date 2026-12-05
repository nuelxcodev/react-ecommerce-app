import { useState } from "react";
import { useForm } from "react-hook-form";
import { LuCheck, LuClock, LuMail } from "react-icons/lu";
import { useDocumentTitle } from "../hooks";
import { api, errorMessage } from "../lib/api";
import { site } from "../config/site";
import Spinner from "../components/ui/Spinner";

export default function Contact() {
  useDocumentTitle("Contact");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    setError("");
    try { await api.post("/contact", data); setSent(true); } catch (err) { setError(errorMessage(err)); }
  };

  return (
    <div className="container-x grid gap-16 py-14 md:py-20 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <p className="eyebrow">Concierge</p>
        <h1 className="mt-3 font-display text-5xl leading-[1.02] md:text-7xl">How may we help?</h1>
        <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-muted">Questions about a piece, an order or delivery — our team will reply personally.</p>
        <ul className="mt-10 space-y-5 text-sm">
          <li className="flex items-center gap-4"><LuMail size={20} className="text-gold-dark" /><a href={`mailto:${site.supportEmail}`} className="link-underline">{site.supportEmail}</a></li>
          <li className="flex items-center gap-4"><LuClock size={20} className="text-gold-dark" /> We typically reply within one business day</li>
        </ul>
      </div>

      <div className="bg-bone p-8 md:p-12">
        {sent ? (
          <div className="py-10 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold/20 text-gold-dark"><LuCheck size={30} /></span><h2 className="mt-6 font-display text-4xl">Message received</h2><p className="mt-3 text-sm text-ink-muted">Thank you — we'll be in touch shortly.</p></div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-7" noValidate>
            <div><label className="label" htmlFor="c-name">Name</label><input id="c-name" className="field" {...register("name", { required: "Please tell us your name" })} />{errors.name && <p className="mt-1 text-xs text-wine">{errors.name.message}</p>}</div>
            <div><label className="label" htmlFor="c-email">Email</label><input id="c-email" type="email" className="field" {...register("email", { required: "Email is required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: "Enter a valid email" } })} />{errors.email && <p className="mt-1 text-xs text-wine">{errors.email.message}</p>}</div>
            <div><label className="label" htmlFor="c-msg">Message</label><textarea id="c-msg" rows={5} className="field resize-none" {...register("message", { required: "Please write a message", minLength: { value: 5, message: "A little more detail, please" } })} />{errors.message && <p className="mt-1 text-xs text-wine">{errors.message.message}</p>}</div>
            {error && <p role="alert" className="text-sm text-wine">{error}</p>}
            <button disabled={isSubmitting} className="btn btn-primary">{isSubmitting ? <Spinner light className="h-4 w-4" /> : "Send message"}</button>
          </form>
        )}
      </div>
    </div>
  );
}
