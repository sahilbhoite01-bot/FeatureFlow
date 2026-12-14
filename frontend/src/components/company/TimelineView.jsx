import { motion } from "framer-motion";
import { FaCircle } from "react-icons/fa";

const STATUS_COLORS = {
  PENDING: { bg: "bg-gray-500", text: "text-secondary", border: "border-gray-500/30" },
  PLANNED: { bg: "bg-blue-500", text: "text-info", border: "border-blue-500/30" },
  IN_PROGRESS: { bg: "bg-yellow-500", text: "text-warning", border: "border-yellow-500/30" },
  COMPLETED: { bg: "bg-green-500", text: "text-success", border: "border-green-500/30" },
  RELEASED: { bg: "bg-mint", text: "text-accent", border: "border-accent" },
};

const TimelineView = ({ features = [] }) => {
  const sorted = [...features]
    .filter(f => f.status !== "RELEASED")
    .sort((a, b) => {
      const order = { PENDING: 0, PLANNED: 1, IN_PROGRESS: 2, COMPLETED: 3 };
      return (order[a.status] || 0) - (order[b.status] || 0);
    });

  const today = new Date();
  const threeMonthsFromNow = new Date(today.getTime() + 90 * 24 * 60 * 60 * 1000);
  const dayRange = (threeMonthsFromNow - today) / (1000 * 60 * 60 * 24);

  const getPosition = (feature) => {
    if (feature.targetDate) {
      const d = new Date(feature.targetDate);
      const daysFromNow = (d - today) / (1000 * 60 * 60 * 24);
      return Math.min(Math.max((daysFromNow / dayRange) * 100, 2), 98);
    }
    const order = { PENDING: 10, PLANNED: 30, IN_PROGRESS: 60, COMPLETED: 85 };
    return order[feature.status] || 10;
  };

  if (sorted.length === 0) {
    return (
      <div className="text-center py-12 bg-elevated rounded-lg border border-dashed border-line">
        <p className="text-muted italic">No features to show in timeline</p>
      </div>
    );
  }

  return (
    <div className="bg-elevated border border-line rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-ink">Roadmap Timeline</h3>
        <div className="flex items-center gap-4 text-xs text-muted">
          {Object.entries(STATUS_COLORS).map(([key, val]) => (
            <span key={key} className="flex items-center gap-1">
              <FaCircle className={`text-[6px] ${val.text}`} />
              {key.replace("_", " ")}
            </span>
          ))}
        </div>
      </div>

      <div className="relative mb-4">
        <div className="h-0.5 bg-elevated rounded-full" />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 text-[10px] text-muted">Today</div>
        <div className="absolute right-0 top-1/2 -translate-y-1/2 text-[10px] text-muted">+90 days</div>
      </div>

      <div className="relative" style={{ minHeight: `${Math.max(sorted.length * 56, 100)}px` }}>
        {sorted.map((feature, i) => {
          const pos = getPosition(feature);
          const colors = STATUS_COLORS[feature.status] || STATUS_COLORS.PENDING;
          return (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="absolute left-0 right-0 flex items-center gap-3"
              style={{ top: `${i * 52}px` }}
            >
              <div className="w-40 shrink-0 text-right">
                <span className="text-xs text-secondary truncate block">{feature.title}</span>
              </div>
              <div className="flex-1 relative h-8">
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-elevated rounded-full" />
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pos}%` }}
                  transition={{ duration: 0.6, delay: i * 0.03 }}
                  className={`absolute top-0 h-full rounded-lg ${colors.bg} bg-opacity-30 border ${colors.border} flex items-center px-3`}
                  style={{ left: "0", width: `${Math.max(pos, 8)}%` }}
                >
                  <span className={`text-[10px] font-bold ${colors.text} truncate`}>
                    {feature.status.replace("_", " ")}
                  </span>
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default TimelineView;
