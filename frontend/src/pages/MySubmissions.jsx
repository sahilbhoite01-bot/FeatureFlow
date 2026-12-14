import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaLightbulb, FaSpinner, FaCheckCircle, FaClock, FaArrowRight, FaExclamationCircle, FaArrowUp, FaTag, FaEdit, FaTrash } from "react-icons/fa";
import { userAPI, featuresAPI } from "../services/api";
import { useToast } from "../context/ToastContext";
import EditFeatureModal from "../components/EditFeatureModal";

const statusConfig = {
  PENDING: { icon: <FaClock className="w-3 h-3" />, color: 'bg-yellow-500/20 text-warning border-yellow-500/30' },
  PLANNED: { icon: <FaLightbulb className="w-3 h-3" />, color: 'bg-purple-500/20 text-testing border-purple-500/30' },
  IN_PROGRESS: { icon: <FaSpinner className="w-3 h-3 animate-spin" />, color: 'bg-blue-500/20 text-info border-blue-500/30' },
  TESTING: { icon: <FaExclamationCircle className="w-3 h-3" />, color: 'bg-cyan-500/20 text-accent border-cyan-500/30' },
  COMPLETED: { icon: <FaCheckCircle className="w-3 h-3" />, color: 'bg-green-500/20 text-success border-green-500/30' },
  RELEASED: { icon: <FaCheckCircle className="w-3 h-3" />, color: 'bg-green-500/20 text-success border-green-500/30' },
};

const priorityColors = {
  P0: 'bg-red-500/20 text-danger border-red-500/30',
  P1: 'bg-yellow-500/20 text-warning border-yellow-500/30',
  P2: 'bg-slate-500/20 text-ink border-slate-500/30',
};

const MySubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const { showToast } = useToast();

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await userAPI.getSubmissions();
    if (Array.isArray(data)) setSubmissions(data);
    setLoading(false);
  };

  const handleEdit = async (form) => {
    const result = await featuresAPI.update(editing.id, form);
    if (result && !result.error) {
      setSubmissions(prev => prev.map(s => s.id === editing.id ? result : s));
      setEditing(null);
      showToast("Updated!", "success");
    } else {
      showToast(result?.error || "Failed to update", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this submission permanently?")) return;
    const result = await featuresAPI.delete(id);
    if (result && !result.error) {
      setSubmissions(prev => prev.filter(s => s.id !== id));
      showToast("Deleted");
    } else {
      showToast(result?.error || "Failed to delete", "error");
    }
  };

  return (
    <div className="min-h-screen bg-canvas pt-9 px-4 sm:px-6 md:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-2">My Submissions</h1>
          <p className="text-accent/80">All feature ideas you've submitted</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><FaSpinner className="animate-spin text-3xl text-accent" /></div>
        ) : submissions.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-line rounded-lg">
            <FaLightbulb className="text-4xl text-muted mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-ink mb-1">No submissions yet</h3>
            <p className="text-secondary">Submit your first feature idea!</p>
            <Link to="/submit" className="inline-block mt-4 px-6 py-2.5 rounded-xl bg-mint text-ink font-medium hover:bg-mint transition">
              Submit Idea
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((s) => {
              const statusCfg = statusConfig[s.status] || statusConfig.PENDING;
              const priorityCfg = priorityColors[s.priority] || priorityColors.P2;
              return (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-elevated rounded-lg border border-line p-6 hover:bg-elevated hover:border-accent transition-all relative overflow-hidden group"
                >
                  <div className="absolute top-0 left-0 w-1 h-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h3 className="text-lg font-bold text-ink">{s.title}</h3>
                        <span className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${statusCfg.color}`}>
                          {statusCfg.icon}
                          {s.status || 'PENDING'}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs font-bold border ${priorityCfg}`}>
                          {s.priority || 'P2'}
                        </span>
                      </div>
                      <p className="text-secondary text-sm mb-4 line-clamp-2">{s.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted">
                        <span className="flex items-center gap-1"><FaTag className="w-3 h-3" /> {s.category}</span>
                        <span className="flex items-center gap-1"><FaArrowUp className="w-3 h-3 text-accent" /> {s.votes || 0} votes</span>
                        <span>{s.createdAt ? new Date(s.createdAt).toLocaleDateString() : ''}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => setEditing(s)} className="w-10 h-10 rounded-xl bg-elevated border border-line flex items-center justify-center text-secondary hover:text-accent hover:bg-elevated transition" title="Edit">
                        <FaEdit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(s.id)} className="w-10 h-10 rounded-xl bg-elevated border border-line flex items-center justify-center text-secondary hover:text-danger hover:bg-elevated transition" title="Delete">
                        <FaTrash className="w-4 h-4" />
                      </button>
                      <Link to="/features" className="w-10 h-10 rounded-xl bg-elevated border border-line flex items-center justify-center text-secondary hover:text-ink hover:bg-elevated transition">
                        <FaArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {editing && (
        <EditFeatureModal feature={editing} onClose={() => setEditing(null)} onSave={handleEdit} />
      )}
    </div>
  );
};

export default MySubmissions;
