import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FiEdit, FiSend, FiTrash } from "react-icons/fi";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useAuth } from "../context/AuthContext";
import { featuresAPI } from "../services/api";
import { Avatar } from "./Interface";

export default function CommentSection({ featureId }) {
  const { user, isCompanyAccount } = useAuth();
  const client = useQueryClient();
  const key = ["feature-comments", featureId];
  const query = useQuery({
    queryKey: key,
    queryFn: async () => {
      const data = await featuresAPI.getComments(featureId);
      if (!Array.isArray(data)) throw new Error(data?.error || "Could not load comments.");
      return data;
    },
  });
  const [text, setText] = useState("");
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const comments = query.data || [];

  async function update(event) {
    event.preventDefault();
    if (busy || !text.trim()) return;
    setBusy(true);
    setError("");
    try {
      const data = editing ? await featuresAPI.updateComment(editing, text.trim()) : await featuresAPI.addComment(featureId, text.trim());
      if (!data?.id) throw new Error(data?.error || "Could not save the comment.");
      client.setQueryData(key, previous => editing ? (previous || []).map(item => item.id === editing ? data : item) : [...(previous || []), data]);
      setEditing(null);
      setText("");
    } catch (failure) {
      setError(failure.message);
    } finally { setBusy(false); }
  }

  async function remove(id) {
    if (busy || !window.confirm("Delete this comment?")) return;
    setBusy(true);
    setError("");
    try {
      const data = await featuresAPI.deleteComment(id);
      if (!data || data.error) throw new Error(data?.error || "Could not delete the comment.");
      client.setQueryData(key, previous => (previous || []).filter(item => item.id !== id));
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }

  return <section aria-label="Comments">
    <h3 className="mb-3 font-semibold">Comments{query.isSuccess ? ` (${comments.length})` : ""}</h3>
    {user && !isCompanyAccount ? <form className="ff-toolbar" onSubmit={update}>
      <label className="ff-label flex-1 min-w-48">{editing ? "Edit comment" : "Add a comment"}<input className="ff-field" value={text} onChange={event => setText(event.target.value)} required /></label>
      {editing && <button type="button" className="ff-button mt-4" onClick={() => { setEditing(null); setText(""); }}>Cancel</button>}
      <button type="submit" className="ff-button ff-button-primary mt-4" disabled={busy || !text.trim()}><FiSend />{editing ? "Save" : "Post"}</button>
    </form> : !user && <p className="ff-muted mb-3"><Link to="/login" className="ff-backlink">Sign in</Link> to leave a comment.</p>}
    {error && <p role="alert" className="ff-error mb-3">{error}</p>}
    {query.isPending ? <p role="status" className="ff-muted">Loading comments…</p> : query.isError ? <p className="ff-error" role="alert">{query.error.message} <button type="button" className="ff-button" onClick={() => query.refetch()}>Retry</button></p> : comments.length === 0 ? <p className="ff-muted">No comments yet.</p> :
      <ul className="ff-review-list">{comments.map(comment => <li key={comment.id}>
        <div className="ff-company-identity flex-wrap"><Avatar name={comment.userName} /><strong>{comment.userName || "Anonymous"}</strong>
          {comment.createdAt && <time className="ff-muted" dateTime={comment.createdAt}>{new Date(comment.createdAt).toLocaleDateString()}</time>}
          {user && !isCompanyAccount && (comment.userId === user.id || (user.email && comment.userEmail === user.email)) && <div className="ml-auto flex gap-1">
            <button type="button" className="ff-icon" aria-label="Edit comment" disabled={busy} onClick={() => { setEditing(comment.id); setText(comment.content); }}><FiEdit /></button>
            <button type="button" className="ff-icon" aria-label="Delete comment" disabled={busy} onClick={() => remove(comment.id)}><FiTrash /></button>
          </div>}
        </div>
        <div className="ff-feature-description my-2"><ReactMarkdown remarkPlugins={[remarkGfm]}>{comment.content || ""}</ReactMarkdown></div>
      </li>)}</ul>}
  </section>;
}
