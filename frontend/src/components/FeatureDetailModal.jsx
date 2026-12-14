import { FiArrowUp, FiBell, FiBookmark, FiEdit, FiLink, FiTrash, FiX } from "react-icons/fi";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useToast } from "../context/ToastContext";
import CommentSection from "./CommentSection";
import Dialog from "./Dialog";
import { Status } from "./Interface";

export default function FeatureDetailModal({ feature, onClose, onVote, onEdit, onDelete, hasVoted, isOwner, actions }) {
  const { showToast } = useToast();

  async function copyLink() {
    const path = feature.companyId ? `/company/${feature.companyId}/features` : "/features";
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}?feature=${feature.id}`);
      showToast("Link copied.", "success");
    } catch {
      showToast("Could not copy the link.", "error");
    }
  }

  return <Dialog label={feature.title} onClose={onClose} variant="ff-drawer ff-feature-drawer">
    <header className="ff-dialog-heading">
      <div><span className="ff-kicker">Feature #{feature.id}</span><h2>{feature.title}</h2></div>
      <button className="ff-icon" type="button" onClick={onClose} aria-label="Close feature details"><FiX /></button>
    </header>
    <div className="ff-release-meta">
      <Status value={feature.status} />
      {feature.category && <span className="ff-badge">{feature.category}</span>}
      {feature.priority && <span className="ff-badge ff-mono">{feature.priority}</span>}
      {feature.targetDate && <span className="ff-badge">Target {new Date(feature.targetDate).toLocaleDateString()}</span>}
    </div>
    <div className="ff-feature-description"><ReactMarkdown remarkPlugins={[remarkGfm]}>{feature.description || ""}</ReactMarkdown></div>
    {typeof feature.progress === "number" && feature.progress > 0 && <label className="ff-feature-progress">Progress <progress value={feature.progress} max="100" /> {feature.progress}%</label>}
    <div className="ff-toolbar">
      <button type="button" className="ff-button ff-button-primary" disabled={hasVoted || actions?.votePending(feature.id)} onClick={() => onVote(feature.id)}><FiArrowUp />{hasVoted ? "Voted" : "Vote"} ({feature.votes ?? feature.upvotes ?? 0})</button>
      {actions && <><button type="button" className="ff-button" aria-pressed={actions.isBookmarked(feature.id)} disabled={actions.actionPending(feature.id)} onClick={() => actions.bookmark(feature.id)}><FiBookmark />{actions.isBookmarked(feature.id) ? "Saved" : "Bookmark"}</button>
        <button type="button" className="ff-button" aria-pressed={actions.isSubscribed(feature.id)} disabled={actions.actionPending(feature.id)} onClick={() => actions.follow(feature.id)}><FiBell />{actions.isSubscribed(feature.id) ? "Following" : "Follow"}</button></>}
      <button type="button" className="ff-button" onClick={copyLink}><FiLink /> Copy link</button>
      {isOwner && onEdit && <button type="button" className="ff-button" onClick={onEdit}><FiEdit /> Edit</button>}
      {isOwner && onDelete && <button type="button" className="ff-button" onClick={onDelete}><FiTrash /> Delete</button>}
    </div>
    <div className="ff-comments"><CommentSection featureId={feature.id} /></div>
  </Dialog>;
}
