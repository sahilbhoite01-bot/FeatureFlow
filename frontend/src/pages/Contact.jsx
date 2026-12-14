import { useState } from "react";
import { FiArrowRight } from "react-icons/fi";
import { PageHeading } from "../components/Interface";
import { contactAPI } from "../services/api";

export default function Contact() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    setBusy(true);
    setResult(null);
    try {
      const response = await contactAPI.submit(Object.fromEntries(new FormData(form)));
      setResult(response);
      if (response.success) form.reset();
    } catch { setResult({ error: "Could not contact support. Please try again." }); }
    finally { setBusy(false); }
  }

  return <main className="ff-page ff-page-narrow">
    <PageHeading title="Contact support" description="Tell us what you need help with and where we can reply." />
    <form className="ff-form-section" onSubmit={submit}>
      <label className="ff-label">Name<input className="ff-field" name="name" autoComplete="name" maxLength={100} required /></label>
      <label className="ff-label">Email<input className="ff-field" name="email" type="email" autoComplete="email" required /></label>
      <label className="ff-label">Subject<input className="ff-field" name="subject" maxLength={150} required /></label>
      <label className="ff-label">Message<textarea className="ff-field" name="message" minLength={10} maxLength={2000} rows={6} required /></label>
      {result?.error && <p role="alert" className="ff-error">{result.error}</p>}
      {result?.success && <p role="status">{result.message}</p>}
      <button className="ff-button ff-button-primary mt-4" disabled={busy}>{busy ? "Sending…" : "Send message"} <FiArrowRight /></button>
    </form>
  </main>;
}
