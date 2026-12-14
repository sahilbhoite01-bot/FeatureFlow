import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { authAPI, companyAPI } from "../services/api";
import { AuthForm, PasswordField } from "../components/AuthForm";

export default function CompanyLogin() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [remembered] = useState(() => localStorage.getItem("rememberedEmail") || "");

  useEffect(() => {
    if (user?.role === "COMPANY_ADMIN") navigate("/company/dashboard", { replace: true });
  }, [user, navigate]);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim();
    const password = data.get("password");
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (register) {
        const result = await companyAPI.register({ companyName: data.get("companyName"), companyId: data.get("companyId"), email, password });
        if (!result.success) throw new Error(result.error || "Could not register the company.");
        setRegister(false);
        setNotice("Company account created. Sign in to continue.");
      } else {
        const result = await authAPI.loginCompany({ email, password });
        if (!result.success) throw new Error(result.error || "Invalid company credentials.");
        if (data.get("remember")) localStorage.setItem("rememberedEmail", email);
        else localStorage.removeItem("rememberedEmail");
        login(result);
        navigate("/company/dashboard", { replace: true });
      }
    } catch (failure) { setError(failure.message || "Could not connect. Try again."); }
    finally { setBusy(false); }
  }

  return <AuthForm title={register ? "Register a company" : "Company sign in"} description="Access your company’s feedback inbox and roadmap.">
    <form className="ff-auth-fields" onSubmit={submit}>
      {register && <>
        <label className="ff-label">Company name<input className="ff-field" name="companyName" autoComplete="organization" required /></label>
        <label className="ff-label">Company identifier<input className="ff-field" name="companyId" required /></label>
      </>}
      <label className="ff-label">Company email<input className="ff-field" name="email" type="email" autoComplete="username" defaultValue={remembered} required /></label>
      <PasswordField autoComplete={register ? "new-password" : "current-password"} />
      {!register && <label className="ff-checkbox"><input type="checkbox" name="remember" defaultChecked={Boolean(remembered)} /> Remember my email</label>}
      {error && <p role="alert" className="ff-error">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <button className="ff-button ff-button-primary" disabled={busy}>{busy ? "Working…" : register ? "Register company" : "Sign in"} <FiArrowRight /></button>
    </form>
    <div className="ff-auth-links"><button type="button" disabled={busy} onClick={() => { setError(""); setNotice(""); setRegister(!register); }}>{register ? "Use an existing company account" : "Register a company"}</button><Link to="/login">Other sign-in options</Link></div>
  </AuthForm>;
}
