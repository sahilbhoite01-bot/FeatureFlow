import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";
import { AuthForm, PasswordField } from "../components/AuthForm";
import GoogleSignIn, { GOOGLE_RETURN_KEY } from "../components/GoogleSignIn";

const roles = {
  user: { name: "Personal account", path: "/features" },
  company: { name: "Company account", path: "/company/dashboard" },
  admin: { name: "Platform administrator", path: "/admin", expectedRole: "ADMIN" },
  superadmin: { name: "Super administrator", path: "/platform-dashboard", expectedRole: "SUPER_ADMIN" },
};

const googleErrors = {
  account: "Use your FeatureFlow password for this account. Google sign-in requires a verified personal account.",
  cancelled: "Google sign-in was cancelled. You can try again.",
  email: "Use a Gmail or Google Workspace account to continue with Google.",
  retry: "Google sign-in could not be completed. Please try again.",
  unavailable: "Google sign-in is currently unavailable.",
};

function personalDestination(requested) {
  if (typeof requested === "string" && /^\/(?:accept-invitation\?|(?:features|roadmap|submit|changelog|leaderboard|workspaces|profile|my-submissions|my-activity|bookmarks|subscriptions|notifications)(?:$|[?#]))/.test(requested)) {
    return requested;
  }
  return roles.user.path;
}

export default function UnifiedLogin({ fixedRole }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const { loginUser, loginAdmin, login, user, loading } = useAuth();
  const [role, setRole] = useState(() => fixedRole || (Object.hasOwn(roles, params.get("role")) ? params.get("role") : "user"));
  const [busy, setBusy] = useState(false);
  const googleResult = params.get("google");
  const [error, setError] = useState(() => Object.hasOwn(googleErrors, googleResult) ? googleErrors[googleResult] : "");
  const [googleReturnTo] = useState(() => googleResult ? sessionStorage.getItem(GOOGLE_RETURN_KEY) : null);
  const googleDestination = googleResult === "success" ? personalDestination(googleReturnTo) : null;
  const invitation = params.get("next");
  const returnTo = personalDestination(invitation?.startsWith("/accept-invitation?") ? invitation : location.state?.returnTo ?? googleReturnTo);
  const finishingGoogle = Boolean(googleDestination && (loading || user?.role === "USER"));

  useEffect(() => {
    if (!googleResult) return;
    sessionStorage.removeItem(GOOGLE_RETURN_KEY);
    if (googleDestination && !loading && user?.role === "USER") navigate(googleDestination, { replace: true });
  }, [googleResult, googleDestination, loading, navigate, user]);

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
      navigate(role === "user" ? returnTo : roles[role].path, { replace: true });
    } catch {
      setError("Could not connect to the sign-in service. Try again.");
    } finally { setBusy(false); }
  }

  return <AuthForm title="Sign in" description={fixedRole && fixedRole !== "user" ? roles[fixedRole].name : "Access your feedback, roadmap, and workspaces."}>
    {finishingGoogle ? <p role="status">Completing Google sign-in…</p> : <>
      {role === "user" && <GoogleSignIn returnTo={returnTo} disabled={busy} />}
      <form className="ff-auth-fields" onSubmit={submit}>
        {!fixedRole && <label className="ff-label">Account type<select className="ff-field" value={role} disabled={busy} onChange={event => { setRole(event.target.value); setError(""); }}>{Object.entries(roles).map(([value, item]) => <option key={value} value={value}>{item.name}</option>)}</select></label>}
        <label className="ff-label">Email<input type="email" name="email" className="ff-field" autoComplete="username" required /></label>
        <PasswordField />
        {(error || googleDestination) && <p className="ff-error" role="alert">{error || googleErrors.retry}</p>}
        <button className="ff-button ff-button-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <FiArrowRight /></button>
      </form>
      <div className="ff-auth-links"><Link to="/forgot-password">Forgot password?</Link><Link to="/register">Create an account</Link>{role === "company" && <Link to="/company/login">Company registration</Link>}{fixedRole && <Link to="/login">Other account types</Link>}</div>
    </>}
  </AuthForm>;
}
