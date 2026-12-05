import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { AnimatePresence, m } from "framer-motion";
import { LuEye, LuEyeOff } from "react-icons/lu";
import { toast } from "react-toastify";
import { useAuth } from "../context/Auth";
import { useDocumentTitle } from "../hooks";
import { api, errorMessage } from "../lib/api";
import Spinner from "../components/ui/Spinner";

const EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const OTP_LENGTH = 5;
const OTP_LIFETIME = 120; // seconds – matches the server

const TITLES = {
  login: ["Welcome back", "Sign in to your account"],
  register: ["Create an account", "Join Nuelmart in under a minute"],
  otp: ["Verify your email", "Enter the 5-digit code we emailed you"],
  forgot: ["Reset password", "We'll email you a secure reset link"],
};

function OtpInput({ value, onChange }) {
  const refs = useRef([]);
  const set = (i, digit) => { const next = value.split(""); next[i] = digit; onChange(next.join("").slice(0, OTP_LENGTH)); };
  return (
    <div className="flex justify-between gap-2" onPaste={(e) => {
      const d = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
      if (d) { e.preventDefault(); onChange(d); refs.current[Math.min(d.length, OTP_LENGTH - 1)]?.focus(); }
    }}>
      {Array.from({ length: OTP_LENGTH }, (_, i) => (
        <input
          key={i} ref={(el) => (refs.current[i] = el)} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={1}
          aria-label={`Digit ${i + 1}`} value={value[i] || ""}
          onChange={(e) => { const d = e.target.value.replace(/\D/g, "").slice(-1); set(i, d); if (d && i < OTP_LENGTH - 1) refs.current[i + 1]?.focus(); }}
          onKeyDown={(e) => { if (e.key === "Backspace" && !value[i] && i > 0) refs.current[i - 1]?.focus(); }}
          className="h-14 w-full min-w-0 border border-sand bg-white text-center font-display text-2xl outline-none transition focus:border-ink"
        />
      ))}
    </div>
  );
}

export default function Auth() {
  useDocumentTitle("Sign in");
  const navigate = useNavigate();
  const location = useLocation();
  const { user, login } = useAuth();
  const [mode, setMode] = useState("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [otp, setOtp] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [expiresAt, setExpiresAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const redirect = location.state?.path;
  const go = (u) => navigate(redirect || (u.role === "admin" ? "/admin" : "/"), { replace: true });

  useEffect(() => { if (mode !== "otp") return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [mode]);
  const secondsLeft = Math.max(0, Math.ceil((expiresAt - now) / 1000));

  if (user && !busy) return <Navigate to={redirect || "/"} replace />;

  const switchMode = (next) => { setMode(next); setError(""); setInfo(""); setShowPw(false); reset(); };

  const finishLogin = (data) => {
    const u = { ...data.user, token: data.token };
    login(u);
    toast(`Welcome, ${u.username || u.email}`, { className: "nm-toast" });
    go(u);
  };

  const run = async (fn) => {
    setError(""); setInfo(""); setBusy(true);
    try { await fn(); } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  };

  const onSubmit = (form) => run(async () => {
    if (mode === "login") finishLogin((await api.post("/login", { email: form.email.trim(), password: form.password })).data);
    else if (mode === "register") {
      const { data } = await api.post("/register", { username: form.username.trim(), email: form.email.trim(), password: form.password });
      setPendingEmail(data.email || form.email.trim()); setExpiresAt(Date.now() + OTP_LIFETIME * 1000); setNow(Date.now()); setOtp(""); setMode("otp"); setInfo(data.message || "");
    } else if (mode === "forgot") {
      const { data } = await api.post("/reset-password-link", { email: form.email.trim() });
      setInfo(data.message);
    }
  });

  const verify = (e) => {
    e.preventDefault();
    if (otp.length < OTP_LENGTH) return setError("Please enter the full code.");
    run(async () => finishLogin((await api.post("/Otpverification", { otp, email: pendingEmail })).data));
  };

  const resend = () => run(async () => {
    const { data } = await api.post("/resendOTP", { email: pendingEmail });
    setExpiresAt(Date.now() + OTP_LIFETIME * 1000); setNow(Date.now()); setInfo(data.message);
  });

  const [title, subtitle] = TITLES[mode];
  const emailField = (
    <div>
      <label className="label" htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="email" className={`field ${errors.email ? "field-error" : ""}`} {...register("email", { required: "Email is required", pattern: { value: EMAIL, message: "Enter a valid email address" } })} />
      {errors.email && <p role="alert" className="mt-1 text-xs text-wine">{errors.email.message}</p>}
    </div>
  );
  const submitBtn = (label) => <button disabled={busy} className="btn btn-primary w-full">{busy ? <Spinner light className="h-4 w-4" /> : label}</button>;

  return (
    <div className="grid min-h-[calc(100vh-110px)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, #ff9b5c 0, transparent 40%), radial-gradient(circle at 80% 80%, #ff6b1a 0, transparent 45%)" }} />
        <div className="relative flex h-full flex-col justify-between p-14 text-ivory">
          <span className="font-display text-2xl font-extrabold tracking-tight">Nuelmart<span className="text-gold">.</span></span>
          <div>
            <p className="font-display text-6xl font-extrabold leading-[1.05]">Shop smart.<br /><span className="text-gold-light">Live better.</span></p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/60">Sign in to track orders, save favourites and enjoy a faster checkout.</p>
          </div>
          <p className="text-xs uppercase tracking-wide2 text-ivory/40">Authentic · Fast delivery · Secure</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-14">
        <div className="w-full max-w-sm">
          <AnimatePresence mode="wait">
            <m.div key={mode} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
              <h1 className="font-display text-4xl font-extrabold">{title}</h1>
              <p className="mt-2 text-sm text-ink-muted">{subtitle}</p>
              {info && <p role="status" className="mt-5 rounded-xl border border-gold/40 bg-gold/10 p-3.5 text-sm">{info}</p>}
              {error && <p role="alert" className="mt-5 rounded-xl border border-wine/30 bg-wine/5 p-3.5 text-sm text-wine">{error}</p>}

              {mode === "otp" ? (
                <form onSubmit={verify} className="mt-8 space-y-6">
                  <OtpInput value={otp} onChange={setOtp} />
                  {submitBtn("Verify & continue")}
                  <button type="button" disabled={secondsLeft > 0 || busy} onClick={resend} className="block w-full text-center text-sm text-ink-muted transition enabled:hover:text-ink disabled:opacity-60">
                    {secondsLeft > 0 ? `Resend code in ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}` : "Resend code"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6" noValidate>
                  {mode === "register" && (
                    <div>
                      <label className="label" htmlFor="username">Username</label>
                      <input id="username" autoComplete="username" className={`field ${errors.username ? "field-error" : ""}`} {...register("username", { required: "Username is required" })} />
                      {errors.username && <p role="alert" className="mt-1 text-xs text-wine">{errors.username.message}</p>}
                    </div>
                  )}
                  {emailField}
                  {mode !== "forgot" && (
                    <div>
                      <label className="label" htmlFor="password">Password</label>
                      <div className="relative">
                        <input id="password" type={showPw ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} className={`field pr-10 ${errors.password ? "field-error" : ""}`} {...register("password", { required: "Password is required", minLength: mode === "register" ? { value: 6, message: "Use at least 6 characters" } : undefined })} />
                        <button type="button" aria-label={showPw ? "Hide password" : "Show password"} onClick={() => setShowPw((v) => !v)} className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-ink-muted hover:text-ink">{showPw ? <LuEyeOff size={18} /> : <LuEye size={18} />}</button>
                      </div>
                      {errors.password && <p role="alert" className="mt-1 text-xs text-wine">{errors.password.message}</p>}
                    </div>
                  )}
                  {submitBtn({ login: "Sign in", register: "Create account", forgot: "Send reset link" }[mode])}
                </form>
              )}

              <div className="mt-8 space-y-3 text-center text-sm text-ink-muted">
                {mode === "login" && <><button onClick={() => switchMode("forgot")} className="block w-full hover:text-ink">Forgot your password?</button><button onClick={() => switchMode("register")} className="link-underline text-ink">New here? Create an account</button></>}
                {mode === "register" && <button onClick={() => switchMode("login")} className="link-underline text-ink">Already registered? Sign in</button>}
                {mode === "forgot" && <button onClick={() => switchMode("login")} className="link-underline text-ink">Back to sign in</button>}
                {mode === "otp" && <button onClick={() => switchMode("register")} className="link-underline text-ink">Use a different email</button>}
              </div>
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
