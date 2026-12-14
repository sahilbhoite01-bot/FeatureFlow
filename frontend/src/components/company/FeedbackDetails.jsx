import { useState, useEffect } from "react";
import { FaClock, FaUser, FaCheckCircle, FaSpinner, FaExclamationCircle, FaTag, FaPaperPlane, FaArrowUp } from "react-icons/fa";
import { userAPI, featuresAPI } from "../../services/api";

const relativeTime = (dateStr) => {
  if (!dateStr) return "";
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString();
};

const initials = (name) => {
  if (!name) return "?";
  return name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
};

const AVATAR_COLORS = [
  "bg-mint", "bg-purple-500", "bg-pink-500", "bg-red-500",
  "bg-orange-500", "bg-amber-500", "bg-green-500", "bg-teal-500",
  "bg-cyan-500", "bg-blue-500",
];

const FeedbackDetails = ({ item, onUpdateStatus, onVote, votedItems = [], onPromoteToFeature }) => {
  const [submitter, setSubmitter] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    if (!item) return;
    const userId = item.userId;
    if (userId) {
      userAPI.getBrief(userId).then(data => {
        if (data && data.name) setSubmitter(data);
      }).catch(() => {});
    }
    featuresAPI.getComments(item.id).then(data => {
      if (Array.isArray(data)) setComments(data);
    }).catch(() => {});
  }, [item?.id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingComment(true);
    const data = await featuresAPI.addComment(item.id, newComment);
    if (data && data.id) {
      setComments(prev => [...prev, data]);
      setNewComment("");
    }
    setSubmittingComment(false);
  };

  if (!item) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-elevated rounded-lg border border-line border-dashed">
        <div className="w-16 h-16 bg-elevated rounded-full flex items-center justify-center mb-4">
          <FaExclamationCircle className="text-3xl text-muted" />
        </div>
        <h3 className="text-xl font-bold text-secondary">Select a feedback</h3>
        <p className="text-muted mt-2">Click on a feedback from the list to view details and manage status.</p>
      </div>
    );
  }

  const statuses = ["Open", "In Progress", "Resolved"];
  const avatarColor = AVATAR_COLORS[(item.userId || 0) % AVATAR_COLORS.length];

  return (
    <div className="bg-elevated border border-line rounded-lg p-8 sticky top-24">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div className="min-w-0">
          <div className="flex items-center gap-3 mb-3">
            <span className="px-3 py-1 rounded-full bg-accent-tint text-accent text-xs font-bold uppercase tracking-wider">
              {item.category}
            </span>
            {item.priority && (
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                item.priority === "P0" ? "bg-red-500/20 text-danger" :
                item.priority === "P1" ? "bg-yellow-500/20 text-warning" :
                "bg-green-500/20 text-success"
              }`}>
                {item.priority}
              </span>
            )}
          </div>
          <h2 className="text-3xl font-bold text-ink break-words">{item.title}</h2>
        </div>
        <div className="text-right shrink-0 ml-4">
          {onVote ? (
            <button
              onClick={() => onVote(item.id)}
              disabled={votedItems.includes(item.id)}
              className={`flex flex-col items-center px-4 py-3 rounded-xl transition ${
                votedItems.includes(item.id)
                  ? "bg-mint text-ink"
                  : "bg-elevated text-secondary hover:bg-accent-tint hover:text-accent"
              }`}
            >
              <FaArrowUp className={`text-lg ${votedItems.includes(item.id) ? "" : ""}`} />
              <span className="text-lg font-black">{item.votes}</span>
              <span className="text-[10px] uppercase font-bold tracking-tighter">Vote</span>
            </button>
          ) : (
            <>
              <div className="text-3xl font-black text-accent">{item.votes}</div>
              <div className="text-xs text-muted uppercase font-bold tracking-tighter">Votes</div>
            </>
          )}
        </div>
      </div>

      {/* Submitter & Date */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-elevated border border-line">
          {submitter ? (
            <div className={`w-10 h-10 rounded-full ${avatarColor} flex items-center justify-center text-ink font-bold text-sm shrink-0`}>
              {initials(submitter.name)}
            </div>
          ) : (
            <FaUser className="text-accent shrink-0" />
          )}
          <div className="min-w-0">
            <div className="text-[10px] text-muted uppercase font-bold">Submitted By</div>
            <div className="text-sm text-ink truncate">{submitter?.name || submitter?.email || `User #${item.userId}`}</div>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 rounded-lg bg-elevated border border-line">
          <FaClock className="text-accent shrink-0" />
          <div>
            <div className="text-[10px] text-muted uppercase font-bold">Date</div>
            <div className="text-sm text-ink" title={item.createdAt ? new Date(item.createdAt).toLocaleString() : ""}>
              {relativeTime(item.createdAt)}
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mb-8">
        <h4 className="text-sm font-bold text-secondary uppercase tracking-widest mb-3">Description</h4>
        <p className="text-ink leading-relaxed bg-elevated p-6 rounded-lg border border-line">
          {item.description}
        </p>
      </div>

      {/* Status Update */}
      <div className="mb-8">
        <h4 className="text-sm font-bold text-secondary uppercase tracking-widest mb-4">Update Status</h4>
        <div className="flex flex-wrap gap-3">
          {statuses.map((status) => (
            <button
              key={status}
              onClick={() => onUpdateStatus(item.id, status)}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 border ${
                item.status === status
                  ? "bg-mint border-accent text-ink shadow-lg "
                  : "bg-elevated border-line text-secondary hover:bg-elevated"
              }`}
            >
              {status === "Open" && <FaExclamationCircle />}
              {status === "In Progress" && <FaSpinner className={item.status === status ? "animate-spin" : ""} />}
              {status === "Resolved" && <FaCheckCircle />}
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Promote to Roadmap Feature */}
      {item.promotedAt && <p className="text-sm text-success">Promoted to the roadmap</p>}
      {onPromoteToFeature && !item.promotedAt && (
        <div className="mb-8">
          <button
            onClick={() => onPromoteToFeature(item)}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-ink shadow-lg transition-all flex items-center justify-center gap-2 border border-line"
          >
            <span>🚀</span> Promote to Roadmap Feature
          </button>
        </div>
      )}

      {/* Comments Section */}
      <div className="mb-6">
        <h4 className="text-sm font-bold text-secondary uppercase tracking-widest mb-4">
          Comments ({comments.length})
        </h4>

        <form onSubmit={handleAddComment} className="flex gap-3 mb-4">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 bg-elevated border border-line rounded-xl px-4 py-3 text-ink text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <button
            type="submit"
            disabled={submittingComment || !newComment.trim()}
            className="px-4 py-3 rounded-xl bg-mint text-ink hover:bg-mint transition disabled:opacity-50 flex items-center gap-2"
          >
            {submittingComment ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
          </button>
        </form>

        <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
          {comments.map((c) => (
            <div key={c.id} className="flex items-start gap-3 p-3 rounded-lg bg-elevated border border-line">
              <div className={`w-8 h-8 rounded-full ${AVATAR_COLORS[(c.userId || 0) % AVATAR_COLORS.length]} flex items-center justify-center text-ink font-bold text-xs shrink-0`}>
                {initials(c.userName)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-ink">{c.userName || "User"}</span>
                  <span className="text-[10px] text-muted">{relativeTime(c.createdAt)}</span>
                </div>
                <p className="text-sm text-secondary">{c.content}</p>
              </div>
            </div>
          ))}
          {comments.length === 0 && (
            <p className="text-muted text-sm text-center py-4">No comments yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeedbackDetails;
