import { motion, AnimatePresence } from "framer-motion";
import { FaInbox, FaLightbulb, FaCheckCircle, FaSpinner, FaExclamationCircle, FaComment, FaArrowUp, FaTimes } from "react-icons/fa";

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

const ActivityFeed = ({ feedback = [], features = [], isOpen, onClose }) => {
  const activities = [];

  feedback.forEach(f => {
    if (f.createdAt) {
      activities.push({ type: "feedback", action: "submitted", label: f.title, date: f.createdAt, icon: <FaInbox />, color: "text-info" });
    }
    if (f.status) {
      activities.push({ type: "feedback", action: `status → ${f.status}`, label: f.title, date: f.updatedAt || f.createdAt, icon: f.status === "Resolved" ? <FaCheckCircle /> : f.status === "In Progress" ? <FaSpinner className="animate-spin" /> : <FaExclamationCircle />, color: f.status === "Resolved" ? "text-success" : f.status === "In Progress" ? "text-warning" : "text-secondary" });
    }
  });

  features.forEach(f => {
    if (f.createdAt) {
      activities.push({ type: "feature", action: "created", label: f.title, date: f.createdAt, icon: <FaLightbulb />, color: "text-warning" });
    }
  });

  activities.sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-16 bottom-0 w-full max-w-md bg-surface border-l border-line z-50 shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between p-5 border-b border-line">
              <h2 className="text-lg font-bold text-ink">Activity Feed</h2>
              <button onClick={onClose} className="text-secondary hover:text-ink p-1 transition">
                <FaTimes />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {activities.length === 0 ? (
                <p className="text-center text-muted italic py-12">No activity yet</p>
              ) : (
                activities.slice(0, 50).map((a, i) => (
                  <motion.div
                    key={`${a.type}-${a.label}-${i}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.01 }}
                    className="flex items-start gap-3 p-3 rounded-lg bg-elevated hover:bg-elevated transition"
                  >
                    <div className={`mt-0.5 ${a.color}`}>{a.icon}</div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-ink truncate">{a.label}</p>
                      <p className="text-xs text-muted">{a.action}</p>
                    </div>
                    <span className="text-[10px] text-muted shrink-0">{relativeTime(a.date)}</span>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ActivityFeed;
