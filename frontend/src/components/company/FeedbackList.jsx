import { motion } from "framer-motion";
import { FaCircle, FaChevronRight, FaArrowUp } from "react-icons/fa";

const getStatusColor = (status) => {
  switch (status) {
    case "Open": return "text-info";
    case "In Progress": return "text-warning";
    case "Resolved": return "text-success";
    default: return "text-secondary";
  }
};

const getCategoryColor = (category) => {
  const colors = {
    Bug: "bg-red-500/20 text-danger border-red-500/30",
    Feature: "bg-accent-tint text-accent border-accent",
    Improvement: "bg-emerald-500/20 text-success border-emerald-500/30",
    "UI/UX": "bg-purple-500/20 text-testing border-purple-500/30",
    Performance: "bg-orange-500/20 text-warning border-orange-500/30",
  };
  return colors[category] || "bg-elevated text-ink border-line";
};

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

const FeedbackList = ({ feedback, onSelect, selectedId, onVote, votedItems = [], bulkMode = false, selectedIds = [], onToggleSelect }) => {
  return (
    <div className="ff-inbox-list">
      {feedback.map((item, i) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.02 }}

          className={`flex items-start gap-3 py-2.5 px-2 transition-colors border-b ${
            selectedId === item.id && !bulkMode
              ? "bg-accent-tint border-accent shadow-lg "
              : "bg-elevated border-line hover:bg-elevated hover:border-line"
          }`}
        >
          {bulkMode && (
            <div className="pt-0.5 shrink-0" >
              <input
                type="checkbox"
                aria-label={"Select " + item.title}
                checked={selectedIds.includes(item.id)}
                onChange={() => onToggleSelect(item.id)}
                className="w-4 h-4 rounded border-line bg-elevated text-accent focus:ring-accent cursor-pointer"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <FaCircle className={`text-[8px] shrink-0 ${getStatusColor(item.status)}`} />
                {bulkMode ? <h4 className="font-semibold text-ink truncate">{item.title}</h4> : <button type="button" className="font-semibold text-ink text-left hover:text-accent" onClick={() => onSelect(item)}>{item.title}</button>}
              </div>
              <FaChevronRight className={`text-xs mt-1 shrink-0 transition-transform ${selectedId === item.id ? "rotate-90" : ""}`} />
            </div>

            <p className="text-secondary text-sm line-clamp-2 mb-3">
              {item.description}
            </p>

            <div className="flex items-center gap-3 text-xs font-medium flex-wrap">
              <span className={`px-2 py-0.5 rounded-md border ${getCategoryColor(item.category)}`}>
                {item.category}
              </span>
              <span className="text-muted">
                {relativeTime(item.createdAt)}
              </span>
              {onVote && !bulkMode ? (
                <button
                  onClick={(e) => { e.stopPropagation(); onVote(item.id); }}
                  disabled={votedItems.includes(item.id)}
                  className={`ml-auto flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                    votedItems.includes(item.id)
                      ? "bg-accent-tint text-accent"
                      : "bg-elevated text-secondary hover:bg-accent-tint hover:text-accent"
                  }`}
                >
                  <FaArrowUp className="text-[10px]" /> {item.votes}
                </button>
              ) : !bulkMode ? (
                <span className="ml-auto text-accent font-bold text-xs">
                  {item.votes} votes
                </span>
              ) : null}
            </div>
          </div>
        </motion.div>
      ))}

      {feedback.length === 0 && (
        <div className="text-center py-16 bg-elevated rounded-lg border border-line">
          <p className="text-muted italic">No feedback found matching your filters.</p>
        </div>
      )}
    </div>
  );
};

export default FeedbackList;
