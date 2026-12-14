import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaArrowUp, FaComment, FaSpinner, FaHistory, FaClock } from "react-icons/fa";
import { Link } from "react-router-dom";
import { userAPI } from "../services/api";

const ITEMS_PER_PAGE = 10;

const MyActivity = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await userAPI.getActivity();
    if (Array.isArray(data)) setActivities(data);
    setLoading(false);
  };

  const visibleActivities = activities.slice(0, visibleCount);
  const hasMore = visibleCount < activities.length;

  return (
    <div className="min-h-screen bg-canvas pt-9 px-4 sm:px-6 md:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-2">My Activity</h1>
          <p className="text-accent/80">Your voting and commenting history</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><FaSpinner className="animate-spin text-3xl text-accent" /></div>
        ) : activities.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-line rounded-lg">
            <FaHistory className="text-4xl text-muted mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-ink mb-1">No activity yet</h3>
            <p className="text-secondary">Start voting and commenting on features!</p>
            <Link to="/features" className="inline-block mt-4 px-6 py-2.5 rounded-xl bg-mint text-ink font-medium hover:bg-mint transition">
              Browse Features
            </Link>
          </div>
        ) : (
          <>
            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-px bg-elevated"></div>
              <div className="space-y-4">
                {visibleActivities.map((a, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className="relative flex gap-5 pl-0"
                  >
                    <div className={`relative z-10 w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                      a.type === "vote"
                        ? 'bg-accent-tint border-accent text-accent'
                        : 'bg-green-500/15 border-green-500/30 text-success'
                    }`}>
                      {a.type === "vote" ? <FaArrowUp /> : <FaComment />}
                    </div>
                    <div className="flex-1 bg-elevated rounded-lg border border-line p-5 hover:bg-elevated transition-all">
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <span className="text-sm font-semibold text-ink">
                          {a.type === "vote" ? "Voted on feature" : "Commented on feature"}
                          <Link to={`/features?feature=${a.featureId}`} className="text-accent hover:text-accent ml-1">#{a.featureId}</Link>
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted shrink-0">
                          <FaClock className="w-3 h-3" />
                          {a.timestamp ? new Date(a.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>
                      {a.content && (
                        <p className="text-secondary text-sm mt-2 bg-elevated rounded-lg p-3 border border-line italic">
                          "{a.content}"
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {hasMore && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={() => setVisibleCount(prev => prev + ITEMS_PER_PAGE)}
                  className="px-8 py-3 rounded-xl bg-elevated border border-line text-ink font-medium hover:bg-elevated transition"
                >
                  Load More ({activities.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyActivity;
