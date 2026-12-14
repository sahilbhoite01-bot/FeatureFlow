import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { FaUser, FaShieldAlt, FaBell, FaCog, FaSave, FaCamera, FaTrashAlt, FaEye, FaEyeSlash, FaEnvelope, FaLock, FaSignOutAlt, FaCheck, FaChevronRight, FaSpinner, FaArrowUp, FaCommentAlt } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { userAPI } from "../services/api";

const tabs = [
  { id: "settings", label: "Profile Settings", icon: <FaUser /> },
  { id: "security", label: "Privacy & Security", icon: <FaShieldAlt /> },
  { id: "notifications", label: "Notifications", icon: <FaBell /> },
  { id: "account", label: "Account", icon: <FaCog /> },
];

const Profile = () => {
  const { user, login, logout } = useAuth();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.tab || "settings");

  useEffect(() => {
    if (location.state?.tab) setActiveTab(location.state.tab);
  }, [location.state]);

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const [notifSettings, setNotifSettings] = useState({
    emailUpdates: true,
    pushNotifications: true,
    weeklyDigest: false,
    mentionAlert: true,
  });
  const [loadingPrefs, setLoadingPrefs] = useState(true);
  const [stats, setStats] = useState({ submissions: 0, activities: 0 });

  useEffect(() => {
    loadNotificationPrefs();
    loadStats();
  }, []);

  const loadStats = async () => {
    const [subs, acts] = await Promise.all([
      userAPI.getSubmissions().catch(() => []),
      userAPI.getActivity().catch(() => []),
    ]);
    setStats({
      submissions: Array.isArray(subs) ? subs.length : 0,
      activities: Array.isArray(acts) ? acts.length : 0,
    });
  };

  const loadNotificationPrefs = async () => {
    setLoadingPrefs(true);
    const data = await userAPI.getNotificationPrefs();
    if (data && typeof data === "object" && !data.error) {
      setNotifSettings({
        emailUpdates: data.emailUpdates ?? true,
        pushNotifications: data.pushNotifications ?? true,
        weeklyDigest: data.weeklyDigest ?? false,
        mentionAlert: data.mentionAlert ?? true,
      });
    }
    setLoadingPrefs(false);
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setAvatar(ev.target?.result || "");
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const data = await userAPI.updateProfile({ name, email, bio, avatar });
    if (data && data.error) {
      setError(data.error);
    } else {
      const updatedUser = { ...user, name: data?.name || name, email: data?.email || email, bio: data?.bio || bio, avatar: data?.avatar || avatar };
      login({ user: updatedUser });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
    setSaving(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { setPasswordError("Passwords do not match"); return; }
    setPasswordError("");
    setChangingPassword(true);
    const data = await userAPI.changePassword({ currentPassword, newPassword });
    if (data && data.error) {
      setPasswordError(data.error);
    } else {
      setPasswordChanged(true);
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
      setTimeout(() => setPasswordChanged(false), 2000);
    }
    setChangingPassword(false);
  };

  const handleToggleNotif = async (key) => {
    const updated = { ...notifSettings, [key]: !notifSettings[key] };
    setNotifSettings(updated);
    await userAPI.updateNotificationPrefs(updated);
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Are you sure? This cannot be undone.")) return;
    if (!window.confirm("Type 'confirm' to delete your account permanently.")) return;
    await userAPI.deleteAccount();
    logout();
  };

  const getInitials = () => {
    if (user?.name) return user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
    return user?.email?.charAt(0).toUpperCase() || "U";
  };

  return (
    <div className="min-h-screen bg-canvas pt-9 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-8 py-8">

        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 flex flex-col gap-6">
          <div className="bg-elevated rounded-lg border border-line p-6 text-center">
            <div className="relative w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold">
              {!avatar && <span>{getInitials()}</span>}
              {avatar && <img src={avatar} alt="" className="w-full h-full rounded-full object-cover" />}
              <label className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-mint border-2 border-gray-950 text-ink flex items-center justify-center cursor-pointer text-xs hover:bg-mint transition">
                <FaCamera />
                <input type="file" accept="image/*" onChange={handleAvatarUpload} hidden />
              </label>
            </div>
            <h2 className="text-lg font-bold text-ink">{user?.name || "User"}</h2>
            <p className="text-sm text-secondary break-all">{user?.email}</p>
            <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide bg-accent-tint text-accent">
              {user?.role === "ADMIN" ? "Admin" : "User"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-elevated rounded-xl p-3 text-center border border-line">
              <FaArrowUp className="text-accent text-sm mx-auto mb-1" />
              <p className="text-lg font-bold text-ink">{stats.submissions}</p>
              <p className="text-[10px] text-muted">Submissions</p>
            </div>
            <div className="bg-elevated rounded-xl p-3 text-center border border-line">
              <FaCommentAlt className="text-success text-sm mx-auto mb-1" />
              <p className="text-lg font-bold text-ink">{stats.activities}</p>
              <p className="text-[10px] text-muted">Activities</p>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-left ${
                  activeTab === tab.id
                    ? "bg-accent-tint text-accent"
                    : "text-secondary hover:bg-elevated hover:text-ink"
                }`}
              >
                <span className="w-5 text-center text-base">{tab.icon}</span>
                <span className="flex-1">{tab.label}</span>
                <FaChevronRight className={`text-xs transition-opacity duration-200 ${activeTab === tab.id ? "opacity-100" : "opacity-0"}`} />
              </button>
            ))}
          </nav>

          <button
            onClick={logout}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-danger text-sm font-medium hover:bg-red-500/20 hover:border-red-500/40 transition"
          >
            <FaSignOutAlt /> Sign Out
          </button>
        </aside>

        {/* Content */}
        <main className="flex-1 min-w-0">
          <motion.div key={activeTab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}>

            {/* Settings Tab */}
            {activeTab === "settings" && (
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-ink mb-1">Profile Settings</h1>
                <p className="text-secondary text-sm mb-7">Manage your personal information</p>
                {error && (
                  <div className="flex items-center gap-2 p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/20 text-danger text-sm font-medium">
                    <span>⚠️</span> {error}
                  </div>
                )}
                <form onSubmit={handleSaveProfile} className="bg-elevated rounded-lg border border-line p-6 sm:p-7 flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-secondary flex items-center gap-1.5"><FaUser /> Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="px-3.5 py-2.5 rounded-xl bg-canvas border border-line text-ink text-sm outline-none focus:border-accent transition"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-secondary flex items-center gap-1.5"><FaEnvelope /> Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="px-3.5 py-2.5 rounded-xl bg-canvas border border-line text-ink text-sm outline-none focus:border-accent transition"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-secondary">Bio</label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell us about yourself..."
                      rows={3}
                      className="px-3.5 py-2.5 rounded-xl bg-canvas border border-line text-ink text-sm outline-none focus:border-accent transition resize-y min-h-[80px]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 self-start px-6 py-2.5 rounded-xl bg-mint text-ink text-sm font-semibold hover:bg-mint transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
                    {saved ? "Saved!" : saving ? "Saving..." : "Save Changes"}
                  </button>
                </form>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === "security" && (
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-ink mb-1">Privacy & Security</h1>
                <p className="text-secondary text-sm mb-7">Manage your password and security preferences</p>
                {passwordError && (
                  <div className="flex items-center gap-2 p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/20 text-danger text-sm font-medium">
                    <span>⚠️</span> {passwordError}
                  </div>
                )}
                <form onSubmit={handleChangePassword} className="bg-elevated rounded-lg border border-line p-6 sm:p-7 flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-secondary flex items-center gap-1.5"><FaLock /> Current Password</label>
                    <div className="flex items-center gap-2">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter current password"
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-canvas border border-line text-ink text-sm outline-none focus:border-accent transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-muted hover:text-ink text-base px-2"
                      >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-secondary flex items-center gap-1.5"><FaLock /> New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="px-3.5 py-2.5 rounded-xl bg-canvas border border-line text-ink text-sm outline-none focus:border-accent transition"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-secondary flex items-center gap-1.5"><FaLock /> Confirm New Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="px-3.5 py-2.5 rounded-xl bg-canvas border border-line text-ink text-sm outline-none focus:border-accent transition"
                    />
                    {newPassword && confirmPassword && newPassword !== confirmPassword && (
                      <span className="text-xs text-danger">Passwords do not match</span>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={!currentPassword || !newPassword || newPassword !== confirmPassword || changingPassword}
                    className="inline-flex items-center justify-center gap-2 self-start px-6 py-2.5 rounded-xl bg-mint text-ink text-sm font-semibold hover:bg-mint transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {changingPassword ? <FaSpinner className="animate-spin" /> : <FaLock />}
                    {passwordChanged ? "Password Updated!" : changingPassword ? "Updating..." : "Change Password"}
                  </button>
                </form>

                <div className="h-px bg-elevated my-7"></div>

                <div className="flex gap-4 p-5 rounded-xl bg-elevated border border-line">
                  <FaShieldAlt className="text-3xl text-accent shrink-0 mt-1" />
                  <div>
                    <h3 className="text-sm font-semibold text-ink mb-2">Security Tips</h3>
                    <ul className="flex flex-col gap-1 text-xs text-secondary">
                      {[
                        "Use a strong password with at least 8 characters",
                        "Include numbers, symbols, and mixed case letters",
                        "Never share your password with anyone",
                      ].map((tip, i) => (
                        <li key={i} className="pl-4 relative before:content-['•'] before:absolute before:left-1 before:text-accent">
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === "notifications" && (
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-ink mb-1">Notifications</h1>
                <p className="text-secondary text-sm mb-7">Choose what notifications you receive</p>
                {loadingPrefs ? (
                  <div className="flex items-center justify-center py-10 bg-elevated rounded-lg border border-line">
                    <FaSpinner className="animate-spin text-2xl text-accent" />
                  </div>
                ) : (
                  <div className="bg-elevated rounded-lg border border-line overflow-hidden">
                    {[
                      { key: "emailUpdates", label: "Email Updates", desc: "Receive email notifications about feature updates" },
                      { key: "pushNotifications", label: "Push Notifications", desc: "Get push notifications in your browser" },
                      { key: "weeklyDigest", label: "Weekly Digest", desc: "Receive a weekly summary of activity" },
                      { key: "mentionAlert", label: "Mention Alerts", desc: "Get notified when someone mentions you" },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between gap-4 px-6 py-4 border-b border-line last:border-b-0">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-sm font-semibold text-ink">{item.label}</span>
                          <span className="text-xs text-secondary">{item.desc}</span>
                        </div>
                        <button
                          onClick={() => handleToggleNotif(item.key)}
                          className={`relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0 ${
                            notifSettings[item.key] ? "bg-mint" : "bg-elevated"
                          }`}
                        >
                          <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-200 ${
                            notifSettings[item.key] ? "translate-x-5" : ""
                          }`}></div>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Account Tab */}
            {activeTab === "account" && (
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-ink mb-1">Account</h1>
                <p className="text-secondary text-sm mb-7">Manage your account settings</p>

                <div className="bg-elevated rounded-lg border border-line overflow-hidden">
                  {[
                    { label: "Member Since", value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A" },
                    { label: "Account Type", value: user?.role === "ADMIN" ? "Admin" : "Standard User" },
                    { label: "Email Verified", value: <><FaCheck className="text-success" /> Yes</> },
                  ].map((row, i) => (
                    <div key={i} className="flex justify-between items-center px-6 py-4 border-b border-line last:border-b-0">
                      <span className="text-sm text-secondary">{row.label}</span>
                      <span className="text-sm font-semibold text-ink flex items-center gap-1.5">{row.value}</span>
                    </div>
                  ))}
                </div>

                <div className="h-px bg-elevated my-7"></div>

                <div className="rounded-xl bg-red-500/5 border border-red-500/20 p-5">
                  <h3 className="text-sm font-semibold text-danger flex items-center gap-2 mb-1">
                    <FaTrashAlt /> Danger Zone
                  </h3>
                  <p className="text-xs text-secondary mb-3">Once you delete your account, there is no going back. Please be certain.</p>
                  <button
                    onClick={handleDeleteAccount}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-red-500/15 border border-red-500/30 text-danger text-xs font-medium hover:bg-red-500/25 transition"
                  >
                    <FaTrashAlt /> Delete Account
                  </button>
                </div>
              </div>
            )}

          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default Profile;
