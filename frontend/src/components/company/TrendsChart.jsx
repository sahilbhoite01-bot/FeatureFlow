import { motion } from "framer-motion";

const TrendsChart = ({ trends = {}, period = "weekly" }) => {
  const entries = Object.entries(trends).sort(([a], [b]) => new Date(a) - new Date(b));
  const maxVal = Math.max(...Object.values(trends), 1);

  if (entries.length === 0) {
    return (
      <div className="text-center py-8 bg-elevated rounded-lg border border-dashed border-line">
        <p className="text-muted italic text-sm">No trend data available yet</p>
      </div>
    );
  }

  return (
    <div className="bg-elevated border border-line rounded-lg p-6">
      <h3 className="text-lg font-bold text-ink mb-5">
        Feedback Volume ({period === "weekly" ? "Weekly" : "Daily"})
      </h3>
      <div role="list" aria-label="Feedback volume by date" className="flex items-end gap-1.5 h-40">
        {entries.map(([date, count], i) => {
          const height = (count / maxVal) * 100;
          const isRecent = i >= entries.length - 3;
          return (
            <motion.div
              key={date}
              role="listitem"
              aria-label={`${date}: ${count} submissions`}
              initial={{ height: 0 }}
              animate={{ height: `${height}%` }}
              transition={{ duration: 0.4, delay: i * 0.02 }}
              className={`flex-1 rounded-t-lg relative group cursor-pointer ${
                isRecent ? "bg-mint" : "bg-accent-tint hover:bg-accent-tint"
              }`}
            >
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] text-secondary opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                {count}
              </div>
              <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[8px] text-muted whitespace-nowrap overflow-hidden max-w-[40px] text-center">
                {new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default TrendsChart;
