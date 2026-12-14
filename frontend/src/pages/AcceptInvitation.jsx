import { AuthForm } from "../components/AuthForm";
import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { workspaceAPI } from "../services/api";

export default function AcceptInvitation() {
  const { user, loading, selectWorkspace } = useAuth();
  const [params] = useSearchParams();
  const token = params.get("token");
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signIn = "/login?next=" + encodeURIComponent(pathname + search);

  async function accept() {
    setBusy(true);
    setError("");
    try {
      const result = await workspaceAPI.accept(token);
      if (!result.id) {
        setError(result.error || "Could not accept the invitation.");
        return;
      }
      selectWorkspace(result);
      navigate("/company/dashboard", { replace: true });
    } catch {
      setError("The workspace service could not be reached. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthForm title="Workspace invitation">
        {loading ? <p role="status">Checking your account…</p> : (
          !token ? <p>Open the invitation link from your email.</p> : !user ? (
            <div className="space-y-3"><p>Sign in with the email address on your invitation.</p>
              <Link to={signIn} className="text-accent underline">Sign in</Link>
            </div>
          ) : <button disabled={busy} onClick={accept} className="ff-button ff-button-primary">Accept invitation</button>
        )}
        {error && <p role="alert" className="text-danger">{error}</p>}
      </AuthForm>
  );
}
