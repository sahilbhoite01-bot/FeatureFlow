import { useId, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaDownload, FaFileCsv, FaFileAlt, FaSpinner, FaTimes, FaCheck } from "react-icons/fa";

const ExportHub = ({ feedback = [], features = [], companyName, isOpen, onClose }) => {
  const [exporting, setExporting] = useState(null);
  const [done, setDone] = useState(null);
  const titleId = useId();

  const handleExportCSV = () => {
    setExporting("csv");
    setTimeout(() => {
      const headers = ["Title", "Description", "Category", "Status", "Votes", "Date"];
      const rows = feedback.map(f => [
        `"${(f.title || "").replace(/"/g, '""')}"`,
        `"${(f.description || "").replace(/"/g, '""')}"`,
        f.category || "",
        f.status || "",
        f.votes || 0,
        f.createdAt ? new Date(f.createdAt).toLocaleDateString() : "",
      ].join(","));
      const csv = [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${companyName || "company"}-feedback-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setExporting(null);
      setDone("csv");
      setTimeout(() => setDone(null), 2000);
    }, 500);
  };

  const handleExportSummary = () => {
    setExporting("summary");
    setTimeout(() => {
      const totalFeedback = feedback.length;
      const openFeedback = feedback.filter(f => f.status === "Open").length;
      const resolvedFeedback = feedback.filter(f => f.status === "Resolved").length;
      const totalFeatures = features.length;
      const totalVotes = features.reduce((s, f) => s + (f.votes || 0), 0);
      const lines = [
        `Dashboard Summary — ${companyName || "Company"}`,
        `Generated: ${new Date().toLocaleString()}`,
        "",
        `--- Feedback ---`,
        `Total: ${totalFeedback}`,
        `Open: ${openFeedback}`,
        `Resolved: ${resolvedFeedback}`,
        "",
        `--- Features ---`,
        `Total: ${totalFeatures}`,
        `Total Votes: ${totalVotes}`,
      ];
      const text = lines.join("\n");
      const blob = new Blob([text], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${companyName || "company"}-summary-${new Date().toISOString().slice(0, 10)}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      setExporting(null);
      setDone("summary");
      setTimeout(() => setDone(null), 2000);
    }, 500);
  };

  const options = [
    { id: "csv", label: "Export CSV", desc: "Download feedback as CSV file", icon: <FaFileCsv />, color: "", action: handleExportCSV },
    { id: "summary", label: "Summary Report", desc: "Plain text summary of all stats", icon: <FaFileAlt />, color: "", action: handleExportSummary },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 "
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="bg-surface border border-line rounded-lg p-8 max-w-md w-full mx-4 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 id={titleId} className="text-2xl font-bold text-ink">Export Data</h2>
              <button onClick={onClose} aria-label="Close export" className="text-muted hover:text-ink transition p-1">
                <FaTimes />
              </button>
            </div>
            <div className="space-y-3">
              {options.map(opt => (
                <button
                  key={opt.id}
                  onClick={opt.action}
                  disabled={exporting === opt.id}
                  className="w-full flex items-center gap-4 p-4 rounded-lg bg-elevated border border-line hover:bg-elevated hover:border-line transition disabled:opacity-50 text-left"
                >
                  <div className={`w-12 h-12 rounded-xl ${opt.color} flex items-center justify-center text-ink text-xl shrink-0`}>
                    {exporting === opt.id ? <FaSpinner className="animate-spin" /> : done === opt.id ? <FaCheck /> : opt.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-ink">{opt.label}</div>
                    <div className="text-sm text-secondary">{opt.desc}</div>
                  </div>
                  <FaDownload className="text-muted shrink-0" />
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ExportHub;
