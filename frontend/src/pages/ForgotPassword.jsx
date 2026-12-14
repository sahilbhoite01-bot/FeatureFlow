import { useState } from "react";
import { Link } from "react-router-dom";
import { authAPI } from "../services/api";
import { AuthForm } from "../components/AuthForm";

export default function ForgotPassword() {
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setStatus(null);
    try { setStatus(await authAPI.forgotPassword(new FormData(event.currentTarget).get("email"))); }
    catch { setStatus({ error: "Could not contact the password reset service. Try again." }); }
    finally { setBusy(false); }
  }

  return <AuthForm title="Reset your password" description="Enter the email address you use to sign in.">
    {status && !status.error ? <p role="status">If an account exists for that address, you’ll receive a reset link.</p> : <form className="ff-auth-fields" onSubmit={submit}>
      <label className="ff-label">Email<input className="ff-field" name="email" type="email" autoComplete="email" required /></label>
      {status?.error && <p role="alert" className="ff-error">{status.error}</p>}
      <button className="ff-button ff-button-primary" disabled={busy}>{busy ? "Sending…" : "Send reset link"}</button>
    </form>}
    <div className="ff-auth-links"><Link to="/login">Back to sign in</Link></div>
  </AuthForm>;
}
