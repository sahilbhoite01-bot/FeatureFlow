import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaBookmark, FaTrash, FaSpinner, FaArrowRight, FaArrowUp, FaTag } from "react-icons/fa";
import { bookmarksAPI } from "../services/api";

const Bookmarks = () => {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await bookmarksAPI.getAll();
    if (Array.isArray(data)) setFeatures(data);
    setLoading(false);
  };

  const removeBookmark = async (id) => {
    const result = await bookmarksAPI.toggle(id);
    if (result && !result.error) {
      setFeatures((prev) => prev.filter((f) => f.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-canvas pt-9 px-4 sm:px-6 md:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-2">Bookmarks</h1>
          <p className="text-accent/80">Features you've bookmarked for later</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><FaSpinner className="animate-spin text-3xl text-accent" /></div>
        ) : features.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-line rounded-lg">
            <FaBookmark className="text-4xl text-muted mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-ink mb-1">No bookmarks yet</h3>
            <p className="text-secondary">Bookmark features to find them quickly later!</p>
            <Link to="/features" className="inline-block mt-4 px-6 py-2.5 rounded-xl bg-mint text-ink font-medium hover:bg-mint transition">
              Browse Features
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {features.map((f) => (
              <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-elevated rounded-lg border border-line p-6 hover:bg-elevated hover:border-accent transition-all relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1 h-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="text-lg font-bold text-ink">{f.title}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-elevated text-secondary border border-line">{f.category}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                        f.status === 'RELEASED' ? 'bg-green-500/20 text-success' :
                        f.status === 'IN_PROGRESS' ? 'bg-blue-500/20 text-info' :
                        f.status === 'PLANNED' ? 'bg-purple-500/20 text-testing' :
                        'bg-slate-500/20 text-ink'
                      }`}>{f.status}</span>
                    </div>
                    <p className="text-secondary text-sm mb-3 line-clamp-2">{f.description}</p>
                    <div className="flex items-center gap-4 text-xs text-muted">
                      <span className="flex items-center gap-1"><FaArrowUp className="w-3 h-3 text-accent" /> {f.votes || 0}</span>
                      <span className="flex items-center gap-1"><FaTag className="w-3 h-3" /> {f.category}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => removeBookmark(f.id)} className="w-10 h-10 rounded-xl bg-elevated border border-line flex items-center justify-center text-secondary hover:text-danger hover:bg-elevated transition" title="Remove bookmark">
                      <FaTrash className="w-4 h-4" />
                    </button>
                    <Link to={`/features?feature=${f.id}`} className="w-10 h-10 rounded-xl bg-elevated border border-line flex items-center justify-center text-secondary hover:text-ink hover:bg-elevated transition">
                      <FaArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookmarks;
