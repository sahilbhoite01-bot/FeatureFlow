import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaChartLine, FaArrowUp, FaArrowDown, FaTags, FaChevronUp, FaChevronDown } from "react-icons/fa";

const QuickStatsBar = ({ feedback = [], features = [] }) => {
  const [collapsed, setCollapsed] = useState(true);

  const totalFeedback = feedback.length;
  const totalFeatures = features.length;
  const totalVotes = features.reduce((s, f) => s + (f.votes || 0), 0);
  const openFeedbacks = feedback.filter(f => f.status === "Open").length;
  const inProgressFeatures = features.filter(f => f.status === "IN_PROGRESS").length;
  const completedFeatures = features.filter(f => f.status === "COMPLETED" || f.status === "RELEASED").length;

  const categoryCounts = feedback.reduce((acc, f) => {
    acc[f.category] = (acc[f.category] || 0) + 1;
    return acc;
  }, {});
  const topCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0];

  const thisWeek = feedback.filter(f => {
    if (!f.createdAt) return false;
    const d = new Date(f.createdAt);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return d >= weekAgo;
  }).length;

  const stats = [
    { label: "Total Feedback", value: totalFeedback, icon: <FaChartLine /> },
    { label: "Total Features", value: totalFeatures, icon: <FaTags /> },
    { label: "Total Votes", value: totalVotes, icon: <FaArrowUp /> },
    { label: "Open", value: openFeedbacks, icon: <FaArrowDown />, color: "text-info" },
    { label: "In Progress", value: inProgressFeatures, icon: <FaArrowUp />, color: "text-warning" },
    { label: "Completed", value: completedFeatures, icon: <FaArrowUp />, color: "text-success" },
    { label: "This Week", value: thisWeek, icon: <FaChartLine />, color: "text-accent" },
    { label: "Top Category", value: topCategory ? `${topCategory[0]} (${topCategory[1]})` : "—", icon: <FaTags /> },
  ];

  return (
    <div className="mb-6">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center gap-2 text-sm text-secondary hover:text-ink transition mb-2"
      >
        {collapsed ? <FaChevronDown /> : <FaChevronUp />}
        Quick Stats
      </button>
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="bg-elevated border border-line rounded-xl p-3 text-center hover:bg-elevated transition"
                >
                  <div className={`text-lg ${s.color || "text-accent"}`}>{s.icon}</div>
                  <div className="text-lg font-bold text-ink mt-1">{s.value}</div>
                  <div className="text-[10px] text-muted uppercase tracking-wider mt-0.5">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuickStatsBar;
