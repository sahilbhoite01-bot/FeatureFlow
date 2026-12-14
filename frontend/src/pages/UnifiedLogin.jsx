import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";
import { AuthForm, PasswordField } from "../components/AuthForm";

const roles = {
  user: { name: "Personal account", path: "/features" },
  company: { name: "Company account", path: "/company/dashboard" },
  admin: { name: "Platform administrator", path: "/admin", expectedRole: "ADMIN" },
  superadmin: { name: "Super administrator", path: "/platform-dashboard", expectedRole: "SUPER_ADMIN" },
};

export default function UnifiedLogin({ fixedRole }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const { loginUser, loginAdmin, login } = useAuth();
  const [role, setRole] = useState(() => fixedRole || (Object.hasOwn(roles, params.get("role")) ? params.get("role") : "user"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim();
    const password = data.get("password");
    setError("");
    setBusy(true);
    try {
      let result;
      if (role === "user") result = await loginUser({ email, password });
      else if (role === "company") result = await authAPI.loginCompany({ email, password });
      else result = await loginAdmin(email, password, roles[role].expectedRole);
      if (!result.success) { setError(result.error || "These credentials could not be verified."); return; }
      if (role === "company") login(result);
      const invitation = params.get("next");
      const requested = location.state?.returnTo;
      const validReturn = typeof requested === "string" && /^\/(features|roadmap|submit|changelog|leaderboard|workspaces|profile|my-submissions|my-activity|bookmarks|subscriptions|notifications)(?:$|[?#])/.test(requested);
      navigate(role === "user" && invitation?.startsWith("/accept-invitation?") ? invitation : role === "user" && validReturn ? requested : roles[role].path, { replace: true });
    } catch {
      setError("Could not connect to the sign-in service. Try again.");
    } finally { setBusy(false); }
  }

  return <AuthForm title="Sign in" description={fixedRole && fixedRole !== "user" ? roles[fixedRole].name : "Access your feedback, roadmap, and workspaces."}>
    <form className="ff-auth-fields" onSubmit={submit}>
      {!fixedRole && <label className="ff-label">Account type<select className="ff-field" value={role} disabled={busy} onChange={event => { setRole(event.target.value); setError(""); }}>{Object.entries(roles).map(([value, item]) => <option key={value} value={value}>{item.name}</option>)}</select></label>}
      <label className="ff-label">Email<input type="email" name="email" className="ff-field" autoComplete="username" required /></label>
      <PasswordField />
      {error && <p className="ff-error" role="alert">{error}</p>}
      <button className="ff-button ff-button-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <FiArrowRight /></button>
    </form>
    <div className="ff-auth-links"><Link to="/forgot-password">Forgot password?</Link><Link to="/register">Create an account</Link>{role === "company" && <Link to="/company/login">Company registration</Link>}{fixedRole && <Link to="/login">Other account types</Link>}</div>
  </AuthForm>;
}
