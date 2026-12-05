import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useDocumentTitle } from "../hooks";
import { api, errorMessage } from "../lib/api";
import Spinner from "../components/ui/Spinner";

export default function ResetPassword() {
  useDocumentTitle("Reset password");
  const [params] = useSearchParams();
  const token = params.get("token");
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const onSubmit = async ({ password }) => {
    setError(""); setBusy(true);
    try {
      await api.post("/reset-password-verification", { password, token });
      toast("Password updated. Please sign in.", { className: "nm-toast" });
      navigate("/login", { replace: true });
    } catch (err) {
      setError(errorMessage(err, "This reset link is invalid or has expired."));
    } finally { setBusy(false); }
  };

  return (
    <div className="container-x grid min-h-[70vh] place-items-center py-16">
      <div className="w-full max-w-sm">
        <p className="eyebrow">Account security</p>
        <h1 className="mt-3 font-display text-5xl">Choose a new password</h1>
        {!token && <p className="mt-6 border border-wine/30 bg-wine/5 p-3.5 text-sm text-wine">This link is missing its token. <Link to="/login" className="underline">Request a new one</Link>.</p>}
        {error && <p role="alert" className="mt-6 border border-wine/30 bg-wine/5 p-3.5 text-sm text-wine">{error}</p>}
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6" noValidate>
          <div><label className="label">New password</label><input type="password" autoComplete="new-password" className="field" {...register("password", { required: "Password is required", minLength: { value: 6, message: "Use at least 6 characters" } })} />{errors.password && <p className="mt-1 text-xs text-wine">{errors.password.message}</p>}</div>
          <div><label className="label">Confirm password</label><input type="password" autoComplete="new-password" className="field" {...register("confirm", { required: "Please confirm your password", validate: (v) => v === watch("password") || "Passwords do not match" })} />{errors.confirm && <p className="mt-1 text-xs text-wine">{errors.confirm.message}</p>}</div>
          <button disabled={busy || !token} className="btn btn-primary w-full">{busy ? <Spinner light className="h-4 w-4" /> : "Update password"}</button>
        </form>
      </div>
    </div>
  );
}
