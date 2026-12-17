import { useEffect, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { authAPI } from "../services/api";

export const GOOGLE_RETURN_KEY = "featureflow-google-return";

export default function GoogleSignIn({ returnTo, disabled }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    authAPI.googleAvailability(request.signal).then(setEnabled).catch(() => {});
    return () => request.abort();
  }, []);

  if (!enabled) return null;

  function signIn() {
    sessionStorage.setItem(GOOGLE_RETURN_KEY, returnTo);
    window.location.assign(authAPI.googleStartUrl);
  }

  return <button type="button" className="ff-button mb-3 w-full" onClick={signIn} disabled={disabled}>
    <FcGoogle aria-hidden="true" /> Continue with Google
  </button>;
}
