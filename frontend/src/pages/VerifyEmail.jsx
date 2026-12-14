import { AuthForm } from "../components/AuthForm";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { authAPI } from "../services/api";

export default function VerifyEmail() {
  const [params, setParams] = useSearchParams();
  const [token] = useState(() => params.get("token"));
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);

  async function submit(event) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    setBusy(true);
    setStatus(null);
    try {
      const result = token ? await authAPI.verifyEmail(token) : await authAPI.resendVerification(email);
      setStatus(result);
      if (token && result.success) setParams({}, { replace: true });
    } catch {
      setStatus({ error: "The verification service could not be reached. Try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthForm title="Verify your email">
        {!token && params.get("registered") && <p role="status" className="mb-3">Check your inbox for your verification link. Once verified, sign in and open Workspaces.</p>}
        {token && status?.success ? (
          <Link to="/login" className="block text-accent underline">Sign in</Link>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {!token && (
              <label className="block">Account email
                <input type="email" name="email" autoComplete="email" required className="mt-1 block w-full rounded-lg border border-line bg-canvas p-3" />
              </label>
            )}
            <button type="submit" disabled={busy} className="ff-button ff-button-primary">
              {token ? "Verify email" : "Send verification link"}
            </button>
          </form>
        )}
        {status?.error && <p role="alert" className="text-danger">{status.error}</p>}
        {status?.success && <p role="status" className="text-success">{status.message}</p>}
        {token && status?.error && <a className="text-accent underline" href="/verify-email">Request a new link</a>}
      </AuthForm>
  );
}
