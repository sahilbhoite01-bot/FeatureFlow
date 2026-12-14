import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaSearch, FaCheckCircle, FaSpinner, FaInbox, FaExclamationCircle,
  FaPlus, FaTrash, FaEdit, FaFilter, FaSort,
  FaChartBar, FaLightbulb,
  FaDownload, FaBell, FaHistory,
  FaCheckDouble, FaCalendarAlt,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import Dialog from "../components/Dialog";
import { FiX } from "react-icons/fi";
import { Avatar, PageHeading } from "../components/Interface";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { feedbackAPI, featuresAPI, companyAPI, getRoadmapItems } from "../services/api";
import FeedbackList from "../components/company/FeedbackList";
import FeedbackDetails from "../components/company/FeedbackDetails";
import CreateFeatureModal from "../components/company/CreateFeatureModal";
import EditFeatureModal from "../components/company/EditFeatureModal";
import ConfirmDialog from "../components/company/ConfirmDialog";
import AnalyticsCharts from "../components/company/AnalyticsCharts";
import QuickStatsBar from "../components/company/QuickStatsBar";
import FloatingCreateButton from "../components/company/FloatingCreateButton";
import SavedFilterViews from "../components/company/SavedFilterViews";
import ActivityFeed from "../components/company/ActivityFeed";
import ExportHub from "../components/company/ExportHub";
import PublishReleaseDialog from "../components/company/PublishReleaseDialog";
import TimelineView from "../components/company/TimelineView";
import TrendsChart from "../components/company/TrendsChart";

const TABS = [
  { key: "feedback", label: "Feedback", icon: <FaInbox /> },
  { key: "features", label: "Features", icon: <FaLightbulb /> },
  { key: "analytics", label: "Analytics", icon: <FaChartBar /> },
];

const STATUSES = ["All", "Open", "In Progress", "Resolved"];
const CATEGORIES = ["All", "Bug", "Feature", "Improvement", "UI/UX", "Performance"];
const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "votes", label: "Most Votes" },
  { value: "status", label: "Status" },
];

const FEATURE_STATUSES = ["PENDING", "UNDER_REVIEW", "PLANNED", "IN_PROGRESS", "TESTING", "COMPLETED", "RELEASED", "REJECTED", "DUPLICATE", "ARCHIVED"];

const relativeTime = (dateStr) => {
  if (!dateStr) return "";
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString();
};

const initials = (name) => {
  if (!name) return "?";
  return name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
};


const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-elevated rounded-lg ${className}`} />
);

const ICON_BG = {
  indigo: "",
  blue: "shadow-blue-500/20",
  yellow: "shadow-amber-500/20",
  green: "shadow-green-500/20",
};
const ICON_COLORS = {
  indigo: "text-accent",
  blue: "text-info",
  yellow: "text-warning",
  green: "text-success",
};
const CARD_GLOWS = {
  indigo: "",
  blue: "shadow-blue-500/10",
  yellow: "shadow-amber-500/10",
  green: "shadow-green-500/10",
};

const StatCard = ({ icon, label, value, color }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ scale: 1.03, y: -4 }}
    transition={{ type: "spring", stiffness: 400, damping: 25 }}
    className={`relative p-6 rounded-lg bg-elevated border border-line shadow-card hover:shadow-xl ${CARD_GLOWS[color]} transition-shadow duration-300 group overflow-hidden`}
  >
    <div className="relative flex items-center gap-4">
      <div className={`w-12 h-12 rounded-lg ${ICON_BG[color]} flex items-center justify-center text-lg shadow-lg ${ICON_COLORS[color]}`}>
        {icon}
      </div>
      <div>
        <div className="text-2xl font-black text-ink tracking-tight">{value}</div>
        <div className="text-xs uppercase font-bold tracking-widest text-muted">{label}</div>
      </div>
    </div>
  </motion.div>
);

const CompanyDashboard = () => {
  const { user, workspace } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState("feedback");

  // Feedback state
  const [feedback, setFeedback] = useState([]);
  const [feedbackLoading, setFeedbackLoading] = useState(true);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [feedbackPage, setFeedbackPage] = useState(1);
  const PER_PAGE = 10;

  // Features state
  const [features, setFeatures] = useState([]);
  const [featuresLoading, setFeaturesLoading] = useState(true);
  const [featuresSearch, setFeaturesSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [featureInitialData, setFeatureInitialData] = useState(null);
  const [promotionId, setPromotionId] = useState(null);
  const [editingFeature, setEditingFeature] = useState(null);
  const [deletingFeature, setDeletingFeature] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [releasingFeature, setReleasingFeature] = useState(null);

  const [companyInfo, setCompanyInfo] = useState(null);

  // Voting
  const [votedItems, setVotedItems] = useState([]);

  // New feedback indicator
  const [prevFeedbackCount, setPrevFeedbackCount] = useState(0);
  const [newFeedbackAlert, setNewFeedbackAlert] = useState(false);

  // UI state
  const [activityOpen, setActivityOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [showTimeline, setShowTimeline] = useState(false);
  const [trendData, setTrendData] = useState(null);
  const [voterData, setVoterData] = useState({});

  const [companyId, setCompanyId] = useState(null);
  const [companyError, setCompanyError] = useState("");

  // Resolve company ID and info from backend on mount
  useEffect(() => {
    let active = true;
    setCompanyId(null);
    setCompanyInfo(null);
    setCompanyError("");
    const resolveCompany = async () => {
      try {
        const data = await companyAPI.getMe();
        if (!active) return;
        if (data && data.id) {
          setCompanyId(data.id);
          setCompanyInfo(data);
        } else {
          setCompanyError(data.error || "Workspace access is unavailable.");
        }
      } catch {
        if (active) setCompanyError("Workspace access is unavailable.");
      }
    };
    resolveCompany();
    return () => { active = false; };
  }, [workspace?.id]);

  // Fetch Feedback
  const fetchFeedback = useCallback(async () => {
    setFeedbackLoading(true);
    try {
      const data = await feedbackAPI.getAll(companyId);
      if (Array.isArray(data)) setFeedback(data);
    } catch {
      setCompanyError("Could not load the feedback inbox.");
    }
    setFeedbackLoading(false);
  }, [companyId]);

  // Fetch Features
  const fetchFeatures = useCallback(async () => {
    setFeaturesLoading(true);
    try {
      setFeatures(await getRoadmapItems(companyId));
    } catch {
      setCompanyError("Could not load roadmap items.");
    }
    setFeaturesLoading(false);
  }, [companyId]);

  useEffect(() => { if (companyId) fetchFeedback(); }, [companyId, fetchFeedback]);
  useEffect(() => { if (companyId) fetchFeatures(); }, [companyId, fetchFeatures]);

  // Detect new feedback
  useEffect(() => {
    if (!feedbackLoading && prevFeedbackCount > 0 && feedback.length > prevFeedbackCount) {
      setNewFeedbackAlert(true);
      setTimeout(() => setNewFeedbackAlert(false), 5000);
    }
    setPrevFeedbackCount(feedback.length);
  }, [feedback.length, feedbackLoading]);

  // Fetch trends
  useEffect(() => {
    if (companyId && activeTab === "analytics") {
      feedbackAPI.getTrends(companyId, "weekly").then(data => {
        if (data && data.trends) setTrendData(data.trends);
      }).catch(() => {});
    }
  }, [companyId, activeTab]);

  // Fetch voters for features
  useEffect(() => {
    if (features.length === 0 || activeTab !== "features") return undefined;
    let active = true;
    const requests = [];
    for (let offset = 0; offset < features.length; offset += 50) {
      requests.push(featuresAPI.getVoters(features.slice(offset, offset + 50).map(feature => feature.id)));
    }
    Promise.all(requests).then(results => {
      if (active) setVoterData(Object.assign({}, ...results.filter(result => !result?.error)));
    }).catch(() => {});
    return () => { active = false; };
  }, [features, activeTab]);

  // Voting handler
  const handleVoteFeedback = async (id) => {
    if (votedItems.includes(id)) return;
    try {
      const data = await feedbackAPI.vote(id);
      if (data && data.success) {
        setFeedback(prev => prev.map(f => f.id === id ? { ...f, votes: data.votes } : f));
        setVotedItems(prev => [...prev, id]);
        showToast("Vote recorded!", "success");
      }
    } catch {
      showToast("Already voted or error occurred", "error");
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = ["Title", "Description", "Category", "Status", "Votes", "Date"];
    const rows = filteredFeedback.map(f => [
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
    a.download = `feedback-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Feedback exported!", "success");
  };

  // Filtered features
  const filteredFeatures = features.filter(f =>
    !featuresSearch || (f.title || "").toLowerCase().includes(featuresSearch.toLowerCase()) ||
    (f.description || "").toLowerCase().includes(featuresSearch.toLowerCase())
  );

  // Feedback handlers
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const updated = await feedbackAPI.updateStatus(id, newStatus);
      if (updated && !updated.error) {
        setFeedback(prev => prev.map(f => f.id === id ? { ...f, status: newStatus } : f));
        if (selectedFeedback?.id === id) setSelectedFeedback(prev => ({ ...prev, status: newStatus }));
        showToast("Status updated", "success");
      }
    } catch {
      showToast("Failed to update status", "error");
    }
  };

  // Feature handlers
  const handleCreateFeature = async (form) => {
    try {
      const data = promotionId ? await feedbackAPI.promote(promotionId, form) : await featuresAPI.create({ ...form, companyId });
      if (!data?.id) {
        showToast(data?.error || "Could not save the roadmap item", "error");
        return false;
      }
      if (promotionId) {
        setSelectedFeedback(null);
        fetchFeedback();
      }
      fetchFeatures();
      showToast(promotionId ? "Feedback promoted to the roadmap" : "Roadmap item created", "success");
      return true;
    } catch {
      showToast("Could not save the roadmap item", "error");
      return false;
    }
  };

  const handlePromoteToFeature = (feedbackItem) => {
    setPromotionId(feedbackItem.id);
    setFeatureInitialData({
      title: feedbackItem.title,
      description: feedbackItem.description,
      category: feedbackItem.category || "Feature",
      priority: feedbackItem.priority || "P1",
    });
    setShowCreateModal(true);
  };

  const handleEditFeature = async (id, form) => {
    try {
      const data = await featuresAPI.update(id, form);
      if (data && !data.error) {
        fetchFeatures();
        showToast("Feature updated!", "success");
      }
    } catch {
      showToast("Failed to update feature", "error");
    }
  };

  const handleDeleteFeature = async () => {
    if (!deletingFeature) return;
    setDeleteLoading(true);
    try {
      const data = await featuresAPI.delete(deletingFeature.id);
      if (data && data.success) {
        fetchFeatures();
        showToast("Feature deleted", "success");
      }
    } catch {
      showToast("Failed to delete feature", "error");
    }
    setDeleteLoading(false);
    setDeletingFeature(null);
  };

  const handleUpdateFeatureStatus = async (id, status) => {
    if (status === "RELEASED") {
      setReleasingFeature(features.find(feature => feature.id === id));
      return;
    }
    setUpdatingStatus(id);
    try {
      const data = await featuresAPI.updateStatus(id, status);
      if (data && !data.error) {
        fetchFeatures();
        showToast(`Status changed to ${status}`, "success");
      } else if (data?.error) {
        showToast(data.error, "error");
      }
    } catch {
      showToast("Failed to update status", "error");
    }
    setUpdatingStatus(null);
  };

  const handleBatchUpdateStatus = async (status) => {
    if (selectedIds.length === 0) return;
    try {
      const data = await feedbackAPI.batchUpdateStatus(selectedIds, status);
      if (data && data.success) {
        fetchFeedback();
        setSelectedIds([]);
        setBulkMode(false);
        showToast(`Updated ${selectedIds.length} items to "${status}"`, "success");
      }
    } catch {
      showToast("Failed to batch update", "error");
    }
  };

  const handleApplyFilter = (filters) => {
    setSearchTerm(filters.searchTerm || "");
    setStatusFilter(filters.statusFilter || "All");
    setCategoryFilter(filters.categoryFilter || "All");
    setSortBy(filters.sortBy || "newest");
  };

  const handleToggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // Sort & filter feedback
  const filteredFeedback = feedback.filter(f => {
    const matchesSearch = (f.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (f.description || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || f.status === statusFilter;
    const matchesCategory = categoryFilter === "All" || f.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  }).sort((a, b) => {
    if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
    if (sortBy === "votes") return (b.votes || 0) - (a.votes || 0);
    if (sortBy === "status") return (a.status || "").localeCompare(b.status || "");
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const totalPages = Math.ceil(filteredFeedback.length / PER_PAGE);
  const pagedFeedback = filteredFeedback.slice((feedbackPage - 1) * PER_PAGE, feedbackPage * PER_PAGE);

  const feedbackStats = {
    total: feedback.length,
    open: feedback.filter(f => f.status === "Open").length,
    inProgress: feedback.filter(f => f.status === "In Progress").length,
    resolved: feedback.filter(f => f.status === "Resolved").length,
  };

  if (!companyId) {
    return <main className="ff-page">
      {companyError ? <p role="alert">{companyError}</p> : <p role="status">Loading workspace…</p>}
    </main>;
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <main className="ff-page ff-company-dashboard">
        <PageHeading title={companyInfo?.companyName || user?.name || "Workspace dashboard"} description="Triage feedback, manage roadmap items, and publish releases.">
          <div className="ff-toolbar mb-0"><Link className="ff-button" to={`/company/${companyId}/roadmap`}>Open roadmap</Link><Link className="ff-button" to={"/company/" + companyId + "/changelog"}>Published releases</Link></div>
        </PageHeading>
        <nav className="ff-tabs" aria-label="Dashboard views">
          {TABS.map(tab => <button key={tab.key} type="button" aria-pressed={activeTab === tab.key} onClick={() => setActiveTab(tab.key)}>{tab.icon}<span className="ml-2">{tab.label}</span></button>)}
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="ff-company-identity">
            <Avatar name={companyInfo?.companyName || user?.name} src={companyInfo?.logo} />
            <span className="ff-muted">{companyInfo?.category || "Workspace"}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActivityOpen(true)}
                className="ff-button"
              >
                <FaHistory className="text-xs" /> Activity
              </button>
              <button
                onClick={() => setExportOpen(true)}
                className="ff-button"
              >
                <FaDownload className="text-xs" /> Export
              </button>
          </div>
        </div>

        {/* Quick Stats */}
        {companyError && <p className="ff-error mb-4" role="alert">{companyError}</p>}
        <QuickStatsBar feedback={feedback} features={features} />

        {/* ==================== FEEDBACK TAB ==================== */}
        <AnimatePresence mode="wait">
          {activeTab === "feedback" && (
            <motion.div key="feedback" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              {/* New feedback alert */}
            <AnimatePresence>
              {newFeedbackAlert && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="mb-6 p-4 rounded-lg bg-accent-tint border border-accent flex items-center gap-3"
                >
                  <FaBell className="text-accent animate-pulse" />
                  <span className="text-accent text-sm font-medium">New feedback received!</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {feedbackLoading ? (
                Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)
              ) : (
                <>
                  <div className="[&>*]:h-full"><StatCard icon={<FaInbox />} label="Total" value={feedbackStats.total} color="indigo" /></div>
                  <div className="[&>*]:h-full"><StatCard icon={<FaExclamationCircle />} label="Open" value={feedbackStats.open} color="blue" /></div>
                  <div className="[&>*]:h-full"><StatCard icon={<FaSpinner className="animate-spin" />} label="In Progress" value={feedbackStats.inProgress} color="yellow" /></div>
                  <div className="[&>*]:h-full"><StatCard icon={<FaCheckCircle />} label="Resolved" value={feedbackStats.resolved} color="green" /></div>
                </>
              )}
            </div>

            <div className="min-w-0">
              {/* LEFT: List */}
              <div className="space-y-4">
                <div className="bg-elevated border border-line rounded-lg p-5 shadow-sm ">
                  <div className="relative mb-3">
                    <FaSearch className="absolute top-3.5 left-4 text-muted" />
                    <input
                      type="text"
                      aria-label="Search feedback" placeholder="Search feedback..."
                      className="w-full pl-12 pr-4 py-3 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all text-sm placeholder-muted"
                      value={searchTerm}
                      onChange={(e) => { setSearchTerm(e.target.value); setFeedbackPage(1); }}
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <div className="relative flex-1 min-w-[120px]">
                      <FaFilter className="absolute top-3 left-3 text-muted text-xs" />
                      <select
                        className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-elevated border border-line text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent appearance-none"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                      >
                        {STATUSES.map(s => <option key={s} value={s} className="bg-surface">{s}</option>)}
                      </select>
                    </div>
                    <div className="relative flex-1 min-w-[120px]">
                      <FaFilter className="absolute top-3 left-3 text-muted text-xs" />
                      <select
                        className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-elevated border border-line text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent appearance-none"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                      >
                        {CATEGORIES.map(c => <option key={c} value={c} className="bg-surface">{c}</option>)}
                      </select>
                    </div>
                    <div className="relative min-w-[100px]">
                      <FaSort className="absolute top-3 left-3 text-muted text-xs" />
                      <select
                        className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-elevated border border-line text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent appearance-none"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                      >
                        {SORT_OPTIONS.map(s => <option key={s.value} value={s.value} className="bg-surface">{s.label}</option>)}
                      </select>
                    </div>
                    <SavedFilterViews
                      companyId={companyId}
                      currentFilters={{ searchTerm, statusFilter, categoryFilter, sortBy }}
                      onApply={handleApplyFilter}
                    />
                    <button
                      onClick={() => setBulkMode(!bulkMode)}
                      className={`px-3 py-2.5 rounded-xl text-sm font-medium transition flex items-center gap-1.5 ${
                        bulkMode
                          ? "bg-accent-tint text-accent border border-accent"
                          : "bg-elevated text-secondary border border-line hover:bg-elevated"
                      }`}
                      title="Toggle bulk select"
                    >
                      <FaCheckDouble /> Bulk
                    </button>
                    <button
                      onClick={handleExportCSV}
                      className="px-3 py-2.5 rounded-xl bg-emerald-600/20 text-success border border-emerald-500/30 text-sm font-medium hover:bg-emerald-600/30 transition flex items-center gap-1.5"
                      title="Export CSV"
                    >
                      <FaDownload /> CSV
                    </button>
                  </div>

                  {bulkMode && selectedIds.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="sticky bottom-0 mt-3 flex items-center gap-3 p-4 rounded-lg bg-accent-tint border border-accent shadow-lg "
                    >
                      <span className="text-sm font-bold text-accent">{selectedIds.length} selected</span>
                      <select
                        className="bg-elevated border border-line rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                        defaultValue=""
                        onChange={(e) => { if (e.target.value) handleBatchUpdateStatus(e.target.value); e.target.value = ""; }}
                      >
                        <option value="" disabled className="bg-surface">Change status...</option>
                        {STATUSES.filter(s => s !== "All").map(s => (
                          <option key={s} value={s} className="bg-surface">{s}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => { setSelectedIds([]); setBulkMode(false); }}
                        className="text-xs text-secondary hover:text-ink transition ml-auto px-3 py-1.5 rounded-lg hover:bg-elevated"
                      >
                        Cancel
                      </button>
                    </motion.div>
                  )}
                </div>

                <div className="min-w-0">
                  {feedbackLoading ? (
                    <div className="space-y-3">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="h-28" />
                      ))}
                    </div>
                  ) : (
                    <FeedbackList
                      feedback={pagedFeedback}
                      onSelect={setSelectedFeedback}
                      selectedId={selectedFeedback?.id}
                      onVote={handleVoteFeedback}
                      votedItems={votedItems}
                      bulkMode={bulkMode}
                      selectedIds={selectedIds}
                      onToggleSelect={handleToggleSelect}
                    />
                  )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-2">
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setFeedbackPage(i + 1)}
                        className={`w-9 h-9 rounded-xl text-sm font-bold transition ${
                          feedbackPage === i + 1
                            ? "bg-mint text-ink"
                            : "bg-elevated text-secondary hover:bg-elevated"
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {selectedFeedback && !showCreateModal && <Dialog label={selectedFeedback.title} onClose={() => setSelectedFeedback(null)} variant="ff-drawer ff-feature-drawer">
                <header className="ff-dialog-heading"><h2>Feedback details</h2><button className="ff-icon" type="button" aria-label="Close feedback details" onClick={() => setSelectedFeedback(null)}><FiX /></button></header>
                <FeedbackDetails
                  item={selectedFeedback}
                  onUpdateStatus={handleUpdateStatus}
                  onVote={handleVoteFeedback}
                  votedItems={votedItems}
                  onPromoteToFeature={handlePromoteToFeature}
                />
              </Dialog>}
            </div>
          </motion.div>
        )}
        </AnimatePresence>

        {/* ==================== FEATURES TAB ==================== */}
        <AnimatePresence mode="wait">
          {activeTab === "features" && (
            <motion.div key="features" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold">Features</h2>
                <p className="text-secondary text-sm">Manage your product roadmap</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowTimeline(!showTimeline)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                    showTimeline
                      ? "bg-accent-tint text-accent border border-accent"
                      : "bg-elevated text-secondary border border-line hover:bg-elevated"
                  }`}
                >
                  <FaCalendarAlt /> Timeline
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl bg-mint text-ink font-bold hover:bg-mint transition shadow-lg shrink-0"
                >
                  <FaPlus /> New Feature
                </motion.button>
              </div>
            </div>

            {showTimeline && (
              <div className="mb-8">
                <TimelineView features={filteredFeatures} />
              </div>
            )}

            {/* Features Search */}
            <div className="relative mb-6 max-w-md">
              <FaSearch className="absolute top-3.5 left-4 text-muted" />
              <input
                type="text"
                aria-label="Search roadmap items" placeholder="Search features..."
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-all text-sm placeholder-muted"
                value={featuresSearch}
                onChange={(e) => setFeaturesSearch(e.target.value)}
              />
            </div>

            {featuresLoading ? (
              <div className="grid gap-2" role="status" aria-label="Loading roadmap items">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-14" />
                ))}
              </div>
            ) : filteredFeatures.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="ff-empty"
              >
                <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center text-accent text-4xl ">
                  <FaLightbulb />
                </div>
                <h3 className="text-2xl font-bold text-ink mb-2 tracking-tight">
                  {featuresSearch ? "No features match your search" : "No features yet"}
                </h3>
                <p className="text-muted mb-8 text-sm">
                  {featuresSearch ? "Try a different search term" : "Create your first feature to start building your roadmap"}
                </p>
                {!featuresSearch && (
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="ff-button ff-button-primary"
                  >
                    <FaPlus className="text-sm" /> Create First Feature
                  </button>
                )}
              </motion.div>
            ) : (
              <ul className="ff-management-list" aria-label="Roadmap items">
                {filteredFeatures.map(feature => <motion.li key={feature.id} layout className="ff-management-row">
                  <div className="ff-management-title">
                    <Link to={"/company/" + companyId + "/features?feature=" + feature.id}>{feature.title}</Link>
                    <div className="ff-release-meta">
                      {feature.category && <span className="ff-badge">{feature.category}</span>}
                      {feature.priority && <span className="ff-badge ff-mono">{feature.priority}</span>}
                      {feature.createdAt && <span className="ff-muted">{relativeTime(feature.createdAt)}</span>}
                    </div>
                  </div>
                  <div className="ff-management-engagement">
                    <span>{feature.votes ?? 0} votes</span><span>{feature.commentCount ?? 0} comments</span>
                    {voterData[feature.id]?.length > 0 && <span className="ff-management-voters" aria-label="Recent voters">
                      {voterData[feature.id].slice(0, 3).map(voter => <span key={voter.userId} className="ff-badge" title={voter.name || "Contributor"}>{initials(voter.name)}</span>)}
                      {voterData[feature.id].length > 3 && <span>+{voterData[feature.id].length - 3}</span>}
                    </span>}
                  </div>
                  <label className="ff-management-progress"><progress max={100} value={feature.progress ?? 0} aria-label={"Progress for " + feature.title} /><span>{feature.progress ?? 0}%</span></label>
                  <div className="ff-management-actions">
                    <select className="ff-field" aria-label={"Status for " + feature.title} value={feature.status || "PENDING"}
                      onChange={event => handleUpdateFeatureStatus(feature.id, event.target.value)} disabled={updatingStatus === feature.id}>
                      {FEATURE_STATUSES.map(status => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
                    </select>
                    <button type="button" onClick={() => setEditingFeature(feature)} className="ff-icon" aria-label={"Edit " + feature.title}><FaEdit /></button>
                    <button type="button" onClick={() => setDeletingFeature(feature)} className="ff-icon" aria-label={"Delete " + feature.title}><FaTrash /></button>
                  </div>
                </motion.li>)}
              </ul>
            )}
          </motion.div>
        )}
        </AnimatePresence>

        {/* ==================== ANALYTICS TAB ==================== */}
        <AnimatePresence mode="wait">
          {activeTab === "analytics" && (
            <motion.div key="analytics" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className="mb-8">
              <h2 className="text-2xl font-bold">Analytics</h2>
              <p className="text-secondary text-sm">Insights into your feedback and features</p>
            </div>
            {featuresLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-32" />
                <Skeleton className="h-64" />
              </div>
            ) : (
              <AnalyticsCharts features={features} />
            )}
            {trendData && (
              <div className="mt-8">
                <TrendsChart trends={trendData} period="weekly" />
              </div>
            )}
          </motion.div>
        )}
        </AnimatePresence>
      </main>

      {/* Modals */}
      {releasingFeature && <PublishReleaseDialog feature={releasingFeature} onClose={() => setReleasingFeature(null)}
        onPublish={async notes => {
          const result = await featuresAPI.publishRelease(releasingFeature.id, notes);
          if (result.id) {
            fetchFeatures();
            showToast("Release published", "success");
          }
          return result;
        }} />}
      <CreateFeatureModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setFeatureInitialData(null);
          setPromotionId(null);
        }}
        onSubmit={handleCreateFeature}
        initialData={featureInitialData}
      />

      {editingFeature && (
        <EditFeatureModal
          isOpen={!!editingFeature}
          onClose={() => setEditingFeature(null)}
          onSubmit={handleEditFeature}
          feature={editingFeature}
        />
      )}

      <ConfirmDialog
        isOpen={!!deletingFeature}
        title="Delete Feature"
        message={`Are you sure you want to delete "${deletingFeature?.title}"? This action cannot be undone.`}
        onConfirm={handleDeleteFeature}
        onCancel={() => setDeletingFeature(null)}
        loading={deleteLoading}
      />

      <ActivityFeed feedback={feedback} features={features} isOpen={activityOpen} onClose={() => setActivityOpen(false)} />

      <ExportHub feedback={feedback} features={features} companyName={companyInfo?.companyName || user?.name} isOpen={exportOpen} onClose={() => setExportOpen(false)} />

      <FloatingCreateButton
        onCreateFeedback={() => { setActiveTab("feedback"); }}
        onCreateFeature={() => { setShowCreateModal(true); }}
      />
    </div>
  );
};

export default CompanyDashboard;
