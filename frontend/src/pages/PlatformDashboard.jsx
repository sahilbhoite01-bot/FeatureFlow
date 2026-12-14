import Dialog from "../components/Dialog";
import { PageHeading, Skeleton } from "../components/Interface";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FaBuilding, FaUsers, FaLightbulb, FaVoteYea, FaTrash, FaSpinner, FaChartBar, FaHistory,
  FaSearch, FaPlus, FaTimes, FaUserAltSlash
} from "react-icons/fa";
import { superAdminAPI } from "../services/api";
import { useToast } from "../context/ToastContext";

const PER_PAGE = 10;

const StatCard = ({ icon, label, value, color }) => {
  const colors = {
    indigo: "bg-accent-tint text-accent border-accent",
    blue: "bg-blue-500/10 text-info border-blue-500/20",
    yellow: "bg-yellow-500/10 text-warning border-yellow-500/20",
    green: "bg-green-500/10 text-success border-green-500/20",
    purple: "bg-purple-500/10 text-testing border-purple-500/20",
  };
  return (
    <motion.div
      initial={{ y: 8 }}
      animate={{ y: 0 }}
      className={`p-6 rounded-lg border ${colors[color]} flex items-center gap-4 shadow-lg`}
    >
      <div className="text-2xl">{icon}</div>
      <div>
        <div className="text-2xl font-black">{value}</div>
        <div className="text-xs uppercase font-bold tracking-widest text-ink">{label}</div>
      </div>
    </motion.div>
  );
};

const Pagination = ({ page, totalPages, onPage }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 mt-4">
      {Array.from({ length: totalPages }).map((_, i) => (
        <button
          key={i}
          onClick={() => onPage(i)}
          className={`w-9 h-9 rounded-xl text-sm font-bold transition ${
            page === i ? "bg-mint text-ink" : "bg-elevated text-secondary hover:bg-elevated"
          }`}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
};

const PlatformDashboard = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [features, setFeatures] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [confirmType, setConfirmType] = useState("company");
  const [companySearch, setCompanySearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [featureSearch, setFeatureSearch] = useState("");
  const [tab, setTab] = useState("overview");

  // Pagination
  const [compPage, setCompPage] = useState(0);
  const [userPage, setUserPage] = useState(0);
  const [featPage, setFeatPage] = useState(0);
  const [compTotal, setCompTotal] = useState(0);
  const [userTotal, setUserTotal] = useState(0);
  const [featTotal, setFeatTotal] = useState(0);

  // Create company modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createForm, setCreateForm] = useState({
    companyName: "", companyIdentifier: "", adminEmail: "", password: "",
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [statsData, companiesData, usersData, activityData, featuresData] = await Promise.all([
          superAdminAPI.getStats(),
          superAdminAPI.getCompanies(),
          superAdminAPI.getUsers(),
          superAdminAPI.getRecentActivity(),
          superAdminAPI.getFeatures(),
        ]);
        if (statsData && !statsData.error) setStats(statsData);
        if (Array.isArray(companiesData)) setCompanies(companiesData);
        else if (companiesData?.content) { setCompanies(companiesData.content); setCompTotal(companiesData.totalElements); }
        if (Array.isArray(usersData)) setUsers(usersData);
        else if (usersData?.content) { setUsers(usersData.content); setUserTotal(usersData.totalElements); }
        if (Array.isArray(featuresData)) setFeatures(featuresData);
        else if (featuresData?.content) { setFeatures(featuresData.content); setFeatTotal(featuresData.totalElements); }
        if (Array.isArray(activityData)) setRecentActivity(activityData);
      } catch {
        showToast("Failed to load dashboard data", "error");
      }
      setLoading(false);
    };
    load();
  }, [showToast]);

  const fetchCompanies = async (page) => {
    const data = await superAdminAPI.getCompanies(page, PER_PAGE);
    if (Array.isArray(data)) { setCompanies(data); setCompTotal(data.length); }
    else if (data?.content) { setCompanies(data.content); setCompTotal(data.totalElements); }
  };

  const fetchUsers = async (page) => {
    const data = await superAdminAPI.getUsers(page, PER_PAGE);
    if (Array.isArray(data)) { setUsers(data); setUserTotal(data.length); }
    else if (data?.content) { setUsers(data.content); setUserTotal(data.totalElements); }
  };

  const fetchFeatures = async (page) => {
    const data = await superAdminAPI.getFeatures(page, PER_PAGE);
    if (Array.isArray(data)) { setFeatures(data); setFeatTotal(data.length); }
    else if (data?.content) { setFeatures(data.content); setFeatTotal(data.totalElements); }
  };

  const handleDelete = (id, type) => {
    setConfirmDelete(id);
    setConfirmType(type);
  };

  const confirmDeleteAction = async () => {
    const id = confirmDelete;
    const type = confirmType;
    setConfirmDelete(null);
    setDeleting(id);
    try {
      let data;
      if (type === "company") data = await superAdminAPI.deleteCompany(id);
      else if (type === "user") data = await superAdminAPI.deleteUser(id);
      else data = await superAdminAPI.deleteFeature(id);

      if (data.success || data === true) {
        showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted`, "success");
        if (type === "company") fetchCompanies(compPage);
        else if (type === "user") fetchUsers(userPage);
        else fetchFeatures(featPage);
      } else {
        showToast(data.error || "Failed to delete", "error");
      }
    } catch {
      showToast("Failed to delete", "error");
    }
    setDeleting(null);
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setCreateLoading(true);
    try {
      const data = await superAdminAPI.createCompany({ companyName: createForm.companyName, companyId: createForm.companyIdentifier, email: createForm.adminEmail, password: createForm.password });
      if (data.success) {
        showToast("Company created!", "success");
        setShowCreateModal(false);
        setCreateForm({ companyName: "", companyIdentifier: "", adminEmail: "", password: "" });
        fetchCompanies(0);
        setCompPage(0);
        const s = await superAdminAPI.getStats();
        if (s && !s.error) setStats(s);
      } else {
        showToast(data.error || "Failed to create company", "error");
      }
    } catch {
      showToast("Connection error", "error");
    }
    setCreateLoading(false);
  };

  const filteredCompanies = companies.filter(c =>
    !companySearch || (c.companyName || "").toLowerCase().includes(companySearch.toLowerCase())
  );
  const filteredUsers = users.filter(u =>
    !userSearch || (u.name || "").toLowerCase().includes(userSearch.toLowerCase()) ||
    (u.email || "").toLowerCase().includes(userSearch.toLowerCase())
  );
  const filteredFeatures = features.filter(f =>
    !featureSearch || (f.title || "").toLowerCase().includes(featureSearch.toLowerCase())
  );

  if (loading) {
    return (
      <main className="ff-page"><Skeleton label="Loading platform administration" /></main>
    );
  }

  return (
    <main className="ff-page">
      <div className="max-w-7xl mx-auto">
        <PageHeading title="Platform administration" description="Manage companies, user accounts, features, and recent platform activity." />

        {/* Tabs */}
        <nav className="ff-tabs" aria-label="Platform administration views">
          {[
            { key: "overview", label: "Overview", icon: <FaChartBar /> },
            { key: "companies", label: "Companies", icon: <FaBuilding /> },
            { key: "users", label: "Users", icon: <FaUsers /> },
            { key: "features", label: "Features", icon: <FaLightbulb /> },
            { key: "activity", label: "Activity", icon: <FaHistory /> },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              type="button"
              aria-pressed={tab === t.key}
            >
              {t.icon}<span className="ml-2">{t.label}</span>
            </button>
          ))}
        </nav>

        {/* ============ OVERVIEW ============ */}
        {tab === "overview" && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatCard icon={<FaBuilding />} label="Companies" value={stats?.totalCompanies ?? "?"} color="indigo" />
              <StatCard icon={<FaUsers />} label="Users" value={stats?.totalUsers ?? "?"} color="blue" />
              <StatCard icon={<FaLightbulb />} label="Features" value={stats?.totalFeatures ?? "?"} color="yellow" />
              <StatCard icon={<FaVoteYea />} label="Total Votes" value={stats?.totalVotes ?? "?"} color="green" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-elevated border border-line rounded-lg p-6">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <FaBuilding className="text-accent" /> Recent Companies
                </h2>
                <div className="space-y-3">
                  {companies.slice(0, 5).map(c => (
                    <div key={c.id} className="flex items-center justify-between p-3 bg-elevated rounded-xl">
                      <div>
                        <p className="font-medium">{c.companyName}</p>
                        <p className="text-xs text-muted">{c.adminEmail}</p>
                      </div>
                      <span className="text-xs text-muted">{c.companyIdentifier}</span>
                    </div>
                  ))}
                  {companies.length === 0 && <p className="text-muted text-sm">No companies registered</p>}
                </div>
              </div>
              <div className="bg-elevated border border-line rounded-lg p-6">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <FaUsers className="text-accent" /> Recent Users
                </h2>
                <div className="space-y-3">
                  {users.slice(0, 5).map(u => (
                    <div key={u.id} className="flex items-center justify-between p-3 bg-elevated rounded-xl">
                      <div>
                        <p className="font-medium">{u.name || "Unknown"}</p>
                        <p className="text-xs text-muted">{u.email}</p>
                      </div>
                    </div>
                  ))}
                  {users.length === 0 && <p className="text-muted text-sm">No users registered</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============ COMPANIES ============ */}
        {tab === "companies" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold">All Companies ({compTotal})</h2>
              <div className="flex gap-3">
                <div className="relative max-w-xs w-full">
                  <FaSearch className="absolute top-3.5 left-4 text-muted" />
                  <input
                    type="text"
                    aria-label="Filter companies on this page" placeholder="Filter this page..."
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent text-sm"
                    value={companySearch}
                    onChange={(e) => setCompanySearch(e.target.value)}
                  />
                </div>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-4 py-3 rounded-xl bg-mint text-ink font-bold hover:bg-mint transition flex items-center gap-2 shrink-0"
                >
                  <FaPlus /> New
                </button>
              </div>
            </div>
            <div className="bg-elevated border border-line rounded-lg overflow-x-auto">
              <table className="min-w-[550px] w-full text-left">
                <thead>
                  <tr className="border-b border-line text-sm text-secondary">
                    <th scope="col" className="p-4 font-medium">ID</th>
                    <th scope="col" className="p-4 font-medium">Name</th>
                    <th scope="col" className="p-4 font-medium">Identifier</th>
                    <th scope="col" className="p-4 font-medium">Admin Email</th>
                    <th scope="col" className="p-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCompanies.map(c => (
                    <tr key={c.id} className="border-b border-line hover:bg-elevated transition">
                      <td className="p-4 text-sm text-secondary">#{c.id}</td>
                      <td className="p-4 font-medium">{c.companyName}</td>
                      <td className="p-4 text-sm text-secondary">{c.companyIdentifier}</td>
                      <td className="p-4 text-sm text-secondary">{c.adminEmail}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDelete(c.id, "company")}
                          disabled={deleting === c.id}
                          className="min-h-10 min-w-10 p-2 rounded-lg bg-red-500/10 text-danger hover:bg-red-500/20 transition disabled:opacity-50"
                          title="Delete company"
                        >
                          {deleting === c.id ? <FaSpinner className="animate-spin" /> : <FaTrash />}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredCompanies.length === 0 && (
                    <tr><td colSpan={5} className="p-8 text-center text-muted">No companies found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <Pagination page={compPage} totalPages={Math.ceil(compTotal / PER_PAGE)} onPage={(p) => { setCompPage(p); fetchCompanies(p); }} />
          </div>
        )}

        {/* ============ USERS ============ */}
        {tab === "users" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold">All Users ({userTotal})</h2>
              <div className="relative max-w-xs w-full">
                <FaSearch className="absolute top-3.5 left-4 text-muted" />
                <input
                  type="text"
                  aria-label="Filter users on this page" placeholder="Filter this page..."
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent text-sm"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="bg-elevated border border-line rounded-lg overflow-x-auto">
              <table className="min-w-[550px] w-full text-left">
                <thead>
                  <tr className="border-b border-line text-sm text-secondary">
                    <th scope="col" className="p-4 font-medium">ID</th>
                    <th scope="col" className="p-4 font-medium">Name</th>
                    <th scope="col" className="p-4 font-medium">Email</th>
                    <th scope="col" className="p-4 font-medium">Role</th>
                    <th scope="col" className="p-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id} className="border-b border-line hover:bg-elevated transition">
                      <td className="p-4 text-sm text-secondary">#{u.id}</td>
                      <td className="p-4 font-medium">{u.name || "Unknown"}</td>
                      <td className="p-4 text-sm text-secondary">{u.email}</td>
                      <td className="p-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          u.role === "ADMIN" ? "bg-purple-500/20 text-testing" : "bg-elevated text-ink"
                        }`}>
                          {u.role || "USER"}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDelete(u.id, "user")}
                          disabled={deleting === u.id}
                          className="min-h-10 min-w-10 p-2 rounded-lg bg-red-500/10 text-danger hover:bg-red-500/20 transition disabled:opacity-50"
                          title="Delete user"
                        >
                          {deleting === u.id ? <FaSpinner className="animate-spin" /> : <FaUserAltSlash />}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan={5} className="p-8 text-center text-muted">No users found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <Pagination page={userPage} totalPages={Math.ceil(userTotal / PER_PAGE)} onPage={(p) => { setUserPage(p); fetchUsers(p); }} />
          </div>
        )}

        {/* ============ FEATURES ============ */}
        {tab === "features" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold">All Features ({featTotal})</h2>
              <div className="relative max-w-xs w-full">
                <FaSearch className="absolute top-3.5 left-4 text-muted" />
                <input
                  type="text"
                  aria-label="Filter features on this page" placeholder="Filter this page..."
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent text-sm"
                  value={featureSearch}
                  onChange={(e) => setFeatureSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-3">
              {filteredFeatures.map(f => (
                <div key={f.id} className="bg-elevated border border-line rounded-lg p-5 flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        f.priority === "P0" ? "bg-red-500/20 text-danger" :
                        f.priority === "P1" ? "bg-yellow-500/20 text-warning" :
                        "bg-green-500/20 text-success"
                      }`}>{f.priority || "P2"}</span>
                      <span className="text-xs text-muted">{f.status}</span>
                      {f.companyId && <span className="text-xs text-muted">Company #{f.companyId}</span>}
                    </div>
                    <h3 className="font-bold truncate">{f.title}</h3>
                    {f.description && <p className="text-xs text-muted mt-1 line-clamp-1">{f.description}</p>}
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-4">
                    <span className="text-xs text-muted">{f.createdAt ? new Date(f.createdAt).toLocaleDateString() : ""}</span>
                    <button
                      onClick={() => handleDelete(f.id, "feature")}
                      disabled={deleting === f.id}
                      className="min-h-10 min-w-10 p-2 rounded-lg bg-red-500/10 text-danger hover:bg-red-500/20 transition disabled:opacity-50"
                      title="Delete feature"
                    >
                      {deleting === f.id ? <FaSpinner className="animate-spin" /> : <FaTrash />}
                    </button>
                  </div>
                </div>
              ))}
              {filteredFeatures.length === 0 && (
                <p className="text-muted text-center py-12">No features found</p>
              )}
            </div>
            <Pagination page={featPage} totalPages={Math.ceil(featTotal / PER_PAGE)} onPage={(p) => { setFeatPage(p); fetchFeatures(p); }} />
          </div>
        )}

        {/* ============ ACTIVITY ============ */}
        {tab === "activity" && (
          <div>
            <h2 className="text-xl font-bold mb-6">Recent Feature Activity</h2>
            <div className="space-y-3">
              {recentActivity.map(f => (
                <div key={f.id} className="bg-elevated border border-line rounded-lg p-5 flex items-start justify-between">
                  <div>
                    <h3 className="font-bold">{f.title}</h3>
                    <p className="text-sm text-secondary mt-1">
                      {f.status} {f.priority ? `| ${f.priority}` : ""} {f.companyId ? `| Company #${f.companyId}` : ""}
                    </p>
                    {f.description && <p className="text-xs text-muted mt-1 line-clamp-1">{f.description}</p>}
                  </div>
                  <span className="text-xs text-muted shrink-0 ml-4">
                    {f.createdAt ? new Date(f.createdAt).toLocaleDateString() : ""}
                  </span>
                </div>
              ))}
              {recentActivity.length === 0 && <p className="text-muted text-center py-12">No recent activity</p>}
            </div>
          </div>
        )}
      </div>

      {confirmDelete && <Dialog label={"Delete " + confirmType} onClose={() => setConfirmDelete(null)}>
        <header className="ff-dialog-heading"><h2>Delete {confirmType}?</h2></header>
        <p className="ff-muted">Deleting this record also removes its associated data.</p>
        <div className="ff-toolbar mt-4 mb-0">
          <button className="ff-button" type="button" onClick={() => setConfirmDelete(null)}>Cancel</button>
          <button className="ff-button bg-red-600" type="button" onClick={confirmDeleteAction}><FaTrash /> Delete</button>
        </div>
      </Dialog>}
      {showCreateModal && <Dialog label="Create company" onClose={() => setShowCreateModal(false)}>
        <header className="ff-dialog-heading"><h2>Create company</h2><button className="ff-icon" type="button" aria-label="Close" onClick={() => setShowCreateModal(false)}><FaTimes /></button></header>
        <form onSubmit={handleCreateCompany} className="ff-auth-fields">
          <input
            type="text"
            aria-label="Company Name"
            placeholder="Company Name"
            required
            className="w-full px-4 py-3 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent text-sm"
            value={createForm.companyName}
            onChange={(e) => setCreateForm({ ...createForm, companyName: e.target.value })}
          />
          <input
            type="text"
            aria-label="Company Identifier (e.g. apple)"
            placeholder="Company Identifier (e.g. apple)"
            required
            className="w-full px-4 py-3 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent text-sm"
            value={createForm.companyIdentifier}
            onChange={(e) => setCreateForm({ ...createForm, companyIdentifier: e.target.value })}
          />
          <input
            type="email"
            aria-label="Admin Email"
            placeholder="Admin Email"
            required
            className="w-full px-4 py-3 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent text-sm"
            value={createForm.adminEmail}
            onChange={(e) => setCreateForm({ ...createForm, adminEmail: e.target.value })}
          />
          <input
            type="password"
            aria-label="Password"
            placeholder="Password"
            required
            className="w-full px-4 py-3 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent text-sm"
            value={createForm.password}
            onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
          />
          <button
            type="submit"
            disabled={createLoading}
            className="w-full py-3.5 rounded-xl bg-mint text-ink font-bold hover:bg-mint transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {createLoading ? <><FaSpinner className="animate-spin" /> Creating...</> : <><FaPlus /> Create Company</>}
          </button>
        </form>
      </Dialog>}
    </main>
  );
};

export default PlatformDashboard;
