import { useState } from "react";
import { LuArrowRight, LuCheck } from "react-icons/lu";
import { api, errorMessage } from "../../lib/api";
import Spinner from "../ui/Spinner";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle"); // idle | loading | done
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setState("loading");
    try {
      await api.post("/newsletter", { email });
      setState("done");
    } catch (err) {
      setError(errorMessage(err));
      setState("idle");
    }
  };

  return (
    <section className="bg-ink py-20 text-ivory md:py-28">
      <div className="container-x mx-auto max-w-3xl text-center">
        <p className="eyebrow !text-gold-light">The Nuelmart List</p>
        <h2 className="section-title mt-4">First to know. First to own.</h2>
        <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-ivory/65">Private previews, new arrivals and invitations — delivered sparingly, never spammed.</p>
        {state === "done" ? (
          <p className="mt-10 inline-flex items-center gap-3 border border-gold/50 px-6 py-4 text-sm text-gold-light"><LuCheck size={18} /> You're on the list. Welcome.</p>
        ) : (
          <form onSubmit={submit} className="mx-auto mt-10 flex max-w-lg border-b border-ivory/40 focus-within:border-gold" noValidate>
            <label htmlFor="nl-email" className="sr-only">Email address</label>
            <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" className="w-full bg-transparent py-4 text-base outline-none placeholder:text-ivory/35" />
            <button disabled={state === "loading"} className="inline-flex items-center gap-2 px-2 text-[12px] font-medium uppercase tracking-wide2 text-gold-light transition hover:text-ivory" aria-label="Subscribe">
              {state === "loading" ? <Spinner light className="h-4 w-4" /> : <>Join <LuArrowRight size={16} /></>}
            </button>
          </form>
        )}
        {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
      </div>
    </section>
  );
}
