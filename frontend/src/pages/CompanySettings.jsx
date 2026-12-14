import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaBuilding, FaEnvelope, FaLock, FaSave, FaSpinner, FaArrowLeft, FaKey, FaEye, FaEyeSlash, FaExclamationCircle, FaGlobe, FaMapMarkerAlt, FaCalendarAlt, FaTag, FaImage, FaAlignLeft } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { companyAPI } from "../services/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CompanySettings = () => {
  const { user, workspace, isCompanyAccount } = useAuth();
  const { showToast } = useToast();
  const [companyId, setCompanyId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    companyName: "",
    adminEmail: "",
    currentPassword: "",
    newPassword: "",
    description: "",
    logo: "",
    website: "",
    category: "",
    founded: "",
    hq: "",
  });

  useEffect(() => {
    const load = async () => {
      if (!user?.id) { setFetching(false); return; }
      try {
        const data = await companyAPI.getMe();
        if (data && data.id) {
          setCompanyId(data.id);
          setForm(prev => ({
            ...prev,
            companyName: data.companyName || "",
            adminEmail: data.adminEmail || "",
            description: data.description || "",
            logo: data.logo || "",
            website: data.website || "",
            category: data.category || "",
            founded: data.founded || "",
            hq: data.hq || "",
          }));
        }
      } catch {
        showToast("Failed to load company info", "error");
      }
      setFetching(false);
    };
    load();
  }, [user?.id, workspace?.id, showToast]);

  const validate = () => {
    const errs = {};
    if (!form.companyName.trim()) errs.companyName = "Company name is required";
    if (isCompanyAccount && !form.adminEmail.trim()) errs.adminEmail = "Admin email is required";
    else if (isCompanyAccount && !EMAIL_REGEX.test(form.adminEmail)) errs.adminEmail = "Invalid email format";
    if (form.newPassword && form.newPassword.length < 6) errs.newPassword = "Password must be at least 6 characters";
    if (form.newPassword && !form.currentPassword) errs.currentPassword = "Enter current password to set a new one";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        companyName: form.companyName,
        adminEmail: isCompanyAccount ? form.adminEmail : undefined,
        currentPassword: form.currentPassword || undefined,
        newPassword: form.newPassword || undefined,
        description: form.description || undefined,
        logo: form.logo || undefined,
        website: form.website || undefined,
        category: form.category || undefined,
        founded: form.founded || undefined,
        hq: form.hq || undefined,
      };
      const data = await companyAPI.update(companyId, payload);
      if (data.success) {
        showToast("Settings saved!", "success");
        setForm(prev => ({ ...prev, currentPassword: "", newPassword: "" }));
      } else {
        showToast(data.error || "Failed to save settings", "error");
      }
    } catch {
      showToast("Connection error", "error");
    }
    setLoading(false);
  };

  if (fetching) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <FaSpinner className="animate-spin text-accent text-3xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink pt-16">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <Link
          to="/company/dashboard"
          className="inline-flex items-center gap-2 text-secondary hover:text-ink mb-8 transition"
        >
          <FaArrowLeft /> Back to Dashboard
        </Link>

        <motion.div
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          className="bg-elevated border border-line rounded-lg p-8"
        >
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 rounded-lg bg-mint flex items-center justify-center text-ink text-2xl">
              <FaBuilding />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Company Settings</h1>
              <p className="text-secondary text-sm">Manage your company profile</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-secondary mb-2" htmlFor="settings-companyName">Company Name</label>
              <div className="relative">
                <FaBuilding className="absolute top-4 left-4 text-accent" />
                <input
                  type="text"
                  id="settings-companyName"
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  className={`w-full pl-12 pr-4 py-3.5 rounded-xl bg-elevated border focus:outline-none focus:ring-2 focus:ring-accent transition-all ${errors.companyName ? "border-red-500" : "border-line"}`}
                />
              </div>
              {errors.companyName && (
                <p className="mt-1 text-xs text-danger flex items-center gap-1"><FaExclamationCircle /> {errors.companyName}</p>
              )}
            </div>

            {isCompanyAccount && (
            <div>
              <label className="block text-sm font-medium text-secondary mb-2" htmlFor="settings-adminEmail">Admin Email</label>
              <div className="relative">
                <FaEnvelope className="absolute top-4 left-4 text-accent" />
                <input
                  type="email"
                  id="settings-adminEmail"
                  name="adminEmail"
                  value={form.adminEmail}
                  onChange={handleChange}
                  className={`w-full pl-12 pr-4 py-3.5 rounded-xl bg-elevated border focus:outline-none focus:ring-2 focus:ring-accent transition-all ${errors.adminEmail ? "border-red-500" : "border-line"}`}
                />
              </div>
              {errors.adminEmail && (
                <p className="mt-1 text-xs text-danger flex items-center gap-1"><FaExclamationCircle /> {errors.adminEmail}</p>
              )}
            </div>)}

            <div className="border-t border-line pt-6">
              <div className="flex items-center gap-3 mb-4">
                <FaBuilding className="text-accent" />
                <h2 className="text-lg font-bold">Company Profile</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-secondary mb-2" htmlFor="settings-description">Description</label>
                  <div className="relative">
                    <FaAlignLeft className="absolute top-4 left-4 text-accent" />
                    <textarea
                      id="settings-description"
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      rows="3"
                      className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary mb-2" htmlFor="settings-logo">Logo URL</label>
                    <div className="relative">
                      <FaImage className="absolute top-4 left-4 text-accent" />
                      <input
                        type="url"
                        id="settings-logo"
                        name="logo"
                        value={form.logo}
                        onChange={handleChange}
                        placeholder="https://example.com/logo.png"
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary mb-2" htmlFor="settings-website">Website</label>
                    <div className="relative">
                      <FaGlobe className="absolute top-4 left-4 text-accent" />
                      <input
                        type="url"
                        id="settings-website"
                        name="website"
                        value={form.website}
                        onChange={handleChange}
                        placeholder="https://example.com"
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary mb-2" htmlFor="settings-category">Category</label>
                    <div className="relative">
                      <FaTag className="absolute top-4 left-4 text-accent" />
                      <input
                        type="text"
                        id="settings-category"
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        placeholder="Tech, Food, etc."
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary mb-2" htmlFor="settings-founded">Founded</label>
                    <div className="relative">
                      <FaCalendarAlt className="absolute top-4 left-4 text-accent" />
                      <input
                        type="text"
                        id="settings-founded"
                        name="founded"
                        value={form.founded}
                        onChange={handleChange}
                        placeholder="e.g. 2010"
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary mb-2" htmlFor="settings-hq">HQ Location</label>
                    <div className="relative">
                      <FaMapMarkerAlt className="absolute top-4 left-4 text-accent" />
                      <input
                        type="text"
                        id="settings-hq"
                        name="hq"
                        value={form.hq}
                        onChange={handleChange}
                        placeholder="City, Country"
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-elevated border border-line focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                      />
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {isCompanyAccount && (            <div className="border-t border-line pt-6">
              <div className="flex items-center gap-3 mb-4">
                <FaKey className="text-accent" />
                <h2 className="text-lg font-bold">Change Password</h2>
              </div>
              <p className="text-sm text-secondary mb-4">Leave blank to keep current password</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-secondary mb-2" htmlFor="settings-currentPassword">Current Password</label>
                  <div className="relative">
                    <FaLock className="absolute top-4 left-4 text-accent" />
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      id="settings-currentPassword"
                      name="currentPassword"
                      value={form.currentPassword}
                      onChange={handleChange}
                      className={`w-full pl-12 pr-12 py-3.5 rounded-xl bg-elevated border focus:outline-none focus:ring-2 focus:ring-accent transition-all ${errors.currentPassword ? "border-red-500" : "border-line"}`}
                    />
                    <button
                      type="button"
                      aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-4 top-4 text-muted hover:text-ink"
                    >
                      {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {errors.currentPassword && (
                    <p className="mt-1 text-xs text-danger flex items-center gap-1"><FaExclamationCircle /> {errors.currentPassword}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary mb-2" htmlFor="settings-newPassword">New Password</label>
                  <div className="relative">
                    <FaLock className="absolute top-4 left-4 text-accent" />
                    <input
                      type={showNewPassword ? "text" : "password"}
                      id="settings-newPassword"
                      name="newPassword"
                      value={form.newPassword}
                      onChange={handleChange}
                      placeholder="Enter new password"
                      className={`w-full pl-12 pr-12 py-3.5 rounded-xl bg-elevated border focus:outline-none focus:ring-2 focus:ring-accent transition-all ${errors.newPassword ? "border-red-500" : "border-line"}`}
                    />
                    <button
                      type="button"
                      aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-4 top-4 text-muted hover:text-ink"
                    >
                      {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  {errors.newPassword && (
                    <p className="mt-1 text-xs text-danger flex items-center gap-1"><FaExclamationCircle /> {errors.newPassword}</p>
                  )}
                </div>
              </div>
            </div>)}

            <motion.button
              type="submit"
              disabled={loading || !companyId}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-4 bg-mint rounded-xl flex items-center justify-center gap-2 font-bold shadow-xl hover:bg-mint transition-all disabled:opacity-50"
            >
              {loading ? <><FaSpinner className="animate-spin" /> Saving...</> : <><FaSave /> Save Settings</>}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default CompanySettings;
