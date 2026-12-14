import { motion } from "framer-motion";

const COLORS = {
  PENDING: { bg: "bg-gray-500", label: "Pending" },
  PLANNED: { bg: "bg-blue-500", label: "Planned" },
  IN_PROGRESS: { bg: "bg-yellow-500", label: "In Progress" },
  COMPLETED: { bg: "bg-green-500", label: "Completed" },
  RELEASED: { bg: "bg-mint", label: "Released" },
};

const CATEGORY_COLORS = {
  Feature: "bg-mint",
  Bug: "bg-red-500",
  Improvement: "bg-emerald-500",
  "UI/UX": "bg-purple-500",
  Performance: "bg-orange-500",
  Food: "bg-pink-500",
  Ecommerce: "bg-cyan-500",
  Transport: "bg-amber-500",
  OTT: "bg-rose-500",
  Tech: "bg-mint",
};

const Bar = ({ label, value, max, color, index }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.05 }}
    className="flex items-center gap-3"
  >
    <span className="w-28 text-sm text-secondary text-right shrink-0">{label}</span>
    <div className="flex-1 h-7 bg-elevated rounded-full overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }}
        transition={{ duration: 0.6, delay: index * 0.05 }}
        className={`h-full rounded-full ${color} flex items-center justify-end pr-3 min-w-[40px]`}
      >
        <span className="text-xs font-bold text-ink">{value}</span>
      </motion.div>
    </div>
  </motion.div>
);

const AnalyticsCharts = ({ features = [] }) => {
  const total = features.length;

  const statusCounts = {};
  features.forEach((f) => {
    const s = f.status || "PENDING";
    statusCounts[s] = (statusCounts[s] || 0) + 1;
  });

  const categoryCounts = {};
  features.forEach((f) => {
    const c = f.category || "Other";
    categoryCounts[c] = (categoryCounts[c] || 0) + 1;
  });

  const totalVotes = features.reduce((sum, f) => sum + (f.votes || 0), 0);
  const maxStatus = Math.max(...Object.values(statusCounts), 1);
  const maxCategory = Math.max(...Object.values(categoryCounts), 1);

  const statusLabels = { PENDING: "Pending", PLANNED: "Planned", IN_PROGRESS: "In Progress", COMPLETED: "Completed", RELEASED: "Released" };

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: "Total", value: total, color: "bg-accent-tint text-accent border-accent" },
          { label: "Open", value: (statusCounts["PENDING"] || 0) + (statusCounts["PLANNED"] || 0), color: "bg-blue-500/10 text-info border-blue-500/20" },
          { label: "In Progress", value: statusCounts["IN_PROGRESS"] || 0, color: "bg-yellow-500/10 text-warning border-yellow-500/20" },
          { label: "Completed", value: (statusCounts["COMPLETED"] || 0) + (statusCounts["RELEASED"] || 0), color: "bg-green-500/10 text-success border-green-500/20" },
          { label: "Total Votes", value: totalVotes, color: "bg-purple-500/10 text-testing border-purple-500/20" },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`p-4 rounded-lg border ${s.color} text-center`}
          >
            <div className="text-2xl font-black">{s.value}</div>
            <div className="text-xs uppercase font-bold tracking-widest">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Status Distribution */}
      <div className="bg-elevated border border-line rounded-lg p-6">
        <h3 className="text-lg font-bold text-ink mb-5">Status Distribution</h3>
        <div className="space-y-3">
          {Object.entries(statusCounts).map(([key, value], i) => (
            <Bar
              key={key}
              label={statusLabels[key] || key}
              value={value}
              max={maxStatus}
              color={COLORS[key]?.bg || "bg-gray-500"}
              index={i}
            />
          ))}
          {Object.keys(statusCounts).length === 0 && (
            <p className="text-muted text-sm text-center py-4">No features yet</p>
          )}
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-elevated border border-line rounded-lg p-6">
        <h3 className="text-lg font-bold text-ink mb-5">Category Breakdown</h3>
        <div className="space-y-3">
          {Object.entries(categoryCounts).map(([key, value], i) => (
            <Bar
              key={key}
              label={key}
              value={value}
              max={maxCategory}
              color={CATEGORY_COLORS[key] || "bg-gray-500"}
              index={i}
            />
          ))}
          {Object.keys(categoryCounts).length === 0 && (
            <p className="text-muted text-sm text-center py-4">No features yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCharts;
