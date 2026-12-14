import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaSave, FaBookmark, FaTrash, FaTimes, FaChevronDown } from "react-icons/fa";

const STORAGE_KEY = "savedFilterViews";

const getViews = (companyId) => {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}-${companyId}`);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
};

const saveViews = (companyId, views) => {
  localStorage.setItem(`${STORAGE_KEY}-${companyId}`, JSON.stringify(views));
};

const SavedFilterViews = ({ companyId, currentFilters, onApply }) => {
  const [views, setViews] = useState([]);
  const [showSave, setShowSave] = useState(false);
  const [viewName, setViewName] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (companyId) setViews(getViews(companyId));
  }, [companyId]);

  const handleSave = () => {
    if (!viewName.trim()) return;
    const updated = [...views, { name: viewName.trim(), filters: { ...currentFilters } }];
    setViews(updated);
    saveViews(companyId, updated);
    setViewName("");
    setShowSave(false);
  };

  const handleDelete = (index) => {
    const updated = views.filter((_, i) => i !== index);
    setViews(updated);
    saveViews(companyId, updated);
  };

  const handleApply = (view) => {
    onApply(view.filters);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-elevated border border-line text-sm text-ink hover:text-ink hover:bg-elevated transition"
      >
        <FaBookmark className="text-xs" />
        Saved Views
        <FaChevronDown className={`text-[10px] transition ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 top-full mt-2 w-64 bg-surface border border-line rounded-lg shadow-2xl z-40 overflow-hidden"
          >
            <div className="p-3 border-b border-line">
              <p className="text-xs text-secondary font-medium uppercase tracking-wider">Saved Views</p>
            </div>
            <div className="py-1 max-h-48 overflow-y-auto">
              {views.length === 0 ? (
                <p className="px-4 py-3 text-sm text-muted italic">No saved views yet</p>
              ) : (
                views.map((view, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 hover:bg-elevated group">
                    <button
                      onClick={() => handleApply(view)}
                      className="flex-1 text-left text-sm text-ink hover:text-ink truncate"
                    >
                      <FaBookmark className="inline mr-2 text-accent text-xs" />
                      {view.name}
                    </button>
                      <button
                        onClick={() => handleDelete(i)}
                        className="opacity-0 group-hover:opacity-100 text-danger hover:text-danger p-1 transition"
                        aria-label={`Delete view ${view.name}`}
                      >
                        <FaTrash className="text-xs" />
                      </button>
                  </div>
                ))
              )}
            </div>
            <div className="border-t border-line p-3">
              {showSave ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={viewName}
                    onChange={(e) => setViewName(e.target.value)}
                    placeholder="View name..."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-elevated border border-line text-sm text-ink focus:outline-none focus:ring-1 focus:ring-accent"
                    onKeyDown={(e) => e.key === "Enter" && handleSave()}
                    autoFocus
                  />
                  <button onClick={handleSave} className="px-3 py-1.5 rounded-lg bg-mint text-ink text-xs font-bold hover:bg-mint transition" aria-label="Save view">
                    <FaSave />
                  </button>
                  <button onClick={() => setShowSave(false)} className="px-2 py-1.5 rounded-lg text-secondary hover:text-ink transition" aria-label="Cancel save">
                    <FaTimes />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowSave(true)}
                  className="flex items-center gap-2 text-sm text-accent hover:text-accent transition w-full justify-center py-1"
                >
                  <FaSave className="text-xs" /> Save Current View
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SavedFilterViews;
