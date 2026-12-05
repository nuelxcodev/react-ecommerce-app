import { useState } from "react";
import { LuArrowRight, LuCheck, LuMail } from "react-icons/lu";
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
    <section className="container-x pt-24">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-gold to-[#ff8a3d] px-6 py-10 text-white shadow-lift md:px-12 md:py-12">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/15" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-ink/10" aria-hidden="true" />
        <div className="relative grid items-center gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="flex items-center gap-4">
            <span className="hidden h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/20 sm:grid"><LuMail size={26} /></span>
            <div>
              <h2 className="font-display text-2xl font-extrabold md:text-3xl">Join our newsletter</h2>
              <p className="mt-1 text-sm text-white/85">Get exclusive offers and be first to know about new arrivals.</p>
            </div>
          </div>
          {state === "done" ? (
            <p className="inline-flex items-center gap-3 rounded-full bg-white/20 px-6 py-4 text-sm font-semibold"><LuCheck size={18} /> You're on the list. Welcome!</p>
          ) : (
            <form onSubmit={submit} className="flex gap-2 rounded-full bg-white p-1.5 shadow-soft" noValidate>
              <label htmlFor="nl-email" className="sr-only">Email address</label>
              <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" className="min-w-0 flex-1 bg-transparent px-4 text-sm text-ink outline-none placeholder:text-ink/40" />
              <button disabled={state === "loading"} className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-navy-light" aria-label="Subscribe">
                {state === "loading" ? <Spinner light className="h-4 w-4" /> : <>Subscribe <LuArrowRight size={16} /></>}
              </button>
            </form>
          )}
        </div>
        {error && <p role="alert" className="relative mt-4 text-sm font-medium text-white">{error}</p>}
      </div>
    </section>
  );
}
