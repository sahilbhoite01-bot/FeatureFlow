import { useState } from "react";
import Dialog from "../Dialog";

export default function PublishReleaseDialog({ feature, onClose, onPublish }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const notes = String(new FormData(event.currentTarget).get("notes")).trim();
    if (!notes) { setError("Enter release notes before publishing."); return; }
    setPending(true);
    setError("");
    try {
      const result = await onPublish(notes);
      if (result.error) setError(result.error);
      else onClose();
    } catch {
      setError("Could not publish the release. Try again.");
    } finally {
      setPending(false);
    }
  }

  return <Dialog label="Publish release" onClose={() => { if (!pending) onClose(); }}>
    <header className="ff-dialog-heading"><h2>Publish release</h2></header>
    <p className="ff-muted">{feature.title}</p>
    <form onSubmit={submit} className="ff-auth-fields mt-4">
      <label className="ff-label">Release notes<textarea className="ff-field" name="notes" required maxLength={4000} rows={6} /></label>
      {error && <p role="alert" className="ff-error">{error}</p>}
      <div className="ff-toolbar ff-form-actions">
        <button type="button" onClick={onClose} disabled={pending} className="ff-button">Cancel</button>
        <button type="submit" disabled={pending} className="ff-button ff-button-primary">{pending ? "Publishing…" : "Publish release"}</button>
      </div>
    </form>
  </Dialog>;
}
