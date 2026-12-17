import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { AuthForm, PasswordField } from "../components/AuthForm";
import GoogleSignIn from "../components/GoogleSignIn";

export default function UserRegister() {
  const { registerUser } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const workspaceIntent = params.get("intent") === "workspace";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function register(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const password = data.get("password");
    if (password !== data.get("confirm")) { setError("The passwords do not match."); return; }
    setBusy(true);
    setError("");
    try {
      const result = await registerUser({ name: String(data.get("name")).trim(), email: String(data.get("email")).trim(), password });
      if (result.success) navigate(`/verify-email?registered=1${workspaceIntent ? "&intent=workspace" : ""}`);
      else setError(result.error || "Could not create your account.");
    } catch { setError("Could not connect to the registration service. Try again."); }
    finally { setBusy(false); }
  }

  return <AuthForm title={workspaceIntent ? "Create a workspace" : "Create an account"} description={workspaceIntent ? "Create a personal account and verify your email to set up a workspace." : "Join FeatureFlow to share ideas, vote, and follow product updates."}>
    <GoogleSignIn returnTo={workspaceIntent ? "/workspaces" : "/features"} disabled={busy} />
    <form className="ff-auth-fields" onSubmit={register}>
      <label className="ff-label">Name<input className="ff-field" name="name" autoComplete="name" required maxLength={255} /></label>
      <label className="ff-label">Email<input className="ff-field" name="email" type="email" autoComplete="email" required /></label>
      <PasswordField autoComplete="new-password" minLength={6} />
      <PasswordField label="Confirm password" name="confirm" autoComplete="new-password" minLength={6} />
      {error && <p className="ff-error" role="alert">{error}</p>}
      <button className="ff-button ff-button-primary" disabled={busy}>{busy ? "Creating account…" : "Create account"} <FiArrowRight /></button>
    </form>
    <div className="ff-auth-links"><Link to="/login">Already have an account? Sign in</Link></div>
  </AuthForm>;
}
