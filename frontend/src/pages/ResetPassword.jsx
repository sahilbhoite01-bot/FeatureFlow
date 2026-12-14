import { AuthForm, PasswordField } from "../components/AuthForm";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { authAPI } from "../services/api";

export default function ResetPassword() {
  const [params, setParams] = useSearchParams();
  const [token] = useState(() => params.get("token"));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);

  async function reset(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const password = fields.get("password");
    if (password !== fields.get("confirm")) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await authAPI.resetPassword(token, password);
      if (!result.success) {
        setError(result.error || "The password could not be reset.");
        return;
      }
      setParams({}, { replace: true });
      setComplete(true);
    } catch {
      setError("The service could not be reached. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthForm title="Set a new password">
        {complete ? (
          <div className="mt-4 space-y-4">
            <p role="status">Your password was updated.</p>
            <Link className="text-accent underline" to="/login">Sign in</Link>
          </div>
        ) : !token ? (
          <div className="mt-4 space-y-4">
            <p>This page requires a link from your password reset email.</p>
            <Link className="text-accent underline" to="/forgot-password">Request a reset link</Link>
          </div>
        ) : (
          <form onSubmit={reset} className="mt-6 space-y-4">
            <PasswordField label="New password" autoComplete="new-password" minLength={6} />
            <PasswordField label="Confirm new password" name="confirm" autoComplete="new-password" minLength={6} />
            {error && <p role="alert" className="text-danger">{error}</p>}
            <button disabled={busy} type="submit" className="ff-button ff-button-primary">
              {busy ? "Updating password…" : "Update password"}
            </button>
          </form>
        )}
      </AuthForm>
  );
}
