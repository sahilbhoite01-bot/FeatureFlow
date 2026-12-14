import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaTimes, FaSpinner } from "react-icons/fa";

const CATEGORIES = ["Feature", "Bug", "Improvement", "UI/UX", "Performance"];
const PRIORITIES = [
  { value: "P0", label: "P0 - Critical", color: "text-danger" },
  { value: "P1", label: "P1 - High", color: "text-warning" },
  { value: "P2", label: "P2 - Medium", color: "text-success" },
];

const EditFeatureModal = ({ isOpen, onClose, onSubmit, feature }) => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Feature",
    priority: "P2",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (feature) {
      setForm({
        title: feature.title || "",
        description: feature.description || "",
        category: feature.category || "Feature",
        priority: feature.priority || "P2",
      });
    }
  }, [feature]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setLoading(true);
    await onSubmit(feature.id, form);
    setLoading(false);
    onClose();
  };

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
            className="bg-surface border border-line rounded-lg p-8 max-w-lg w-full mx-4 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-ink">Edit Feature</h2>
              <button onClick={onClose} className="text-muted hover:text-ink transition p-1">
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-sm text-secondary font-medium mb-1.5 block">Title *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Feature title"
                  required
                  className="w-full bg-elevated border border-line rounded-xl px-4 py-3 text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div>
                <label className="text-sm text-secondary font-medium mb-1.5 block">Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the feature..."
                  rows={4}
                  className="w-full bg-elevated border border-line rounded-xl px-4 py-3 text-ink focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-secondary font-medium mb-1.5 block">Category</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="w-full bg-elevated border border-line rounded-xl px-4 py-3 text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c} className="bg-surface">{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm text-secondary font-medium mb-1.5 block">Priority</label>
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                    className="w-full bg-elevated border border-line rounded-xl px-4 py-3 text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p.value} value={p.value} className="bg-surface">{p.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl bg-elevated border border-line text-ink font-medium hover:bg-elevated transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !form.title.trim()}
                  className="flex-1 py-3 rounded-xl bg-mint text-ink font-bold hover:bg-mint transition disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading && <FaSpinner className="animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EditFeatureModal;
