import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiActivity, FiArchive, FiArrowRight, FiBell, FiBookOpen, FiBriefcase, FiChevronDown, FiCompass, FiGrid, FiHome, FiInbox, FiLogOut, FiMenu, FiMessageSquare, FiMoon, FiSearch, FiSettings, FiSidebar, FiSun, FiUser, FiX } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { notificationsAPI, openNotificationStream, workspaceAPI } from "../services/api";
import BrandMark from "./BrandMark";
import Dialog from "./Dialog";
import { Avatar, getInitials } from "./Interface";

export const authPaths = new Set(["/login", "/user-login", "/admin-login", "/company/login", "/super-admin/login", "/forgot-password", "/reset-password", "/login-selector", "/register", "/verify-email", "/accept-invitation"]);

const accountLinks = [
  ["Profile", "/profile", FiUser], ["My submissions", "/my-submissions", FiInbox], ["My activity", "/my-activity", FiActivity],
  ["Bookmarks", "/bookmarks", FiArchive], ["Subscriptions", "/subscriptions", FiBookOpen], ["Notifications", "/notifications", FiBell],
];

export default function Header({ application, collapsed, onCollapse }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, workspace, isAdmin, isSuperAdmin, isCompanyAdmin, isCompanyAccount, isWorkspaceAdmin, selectWorkspace, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const { showToast } = useToast();
  const [panel, setPanel] = useState(null);
  const [query, setQuery] = useState("");
  const [unread, setUnread] = useState(0);
  const userId = user?.id;

  useEffect(() => {
    if (!userId || isCompanyAccount) return undefined;
    let active = true;
    const refresh = () => notificationsAPI.getUnreadCount().then(result => {
      if (active && typeof result.count === "number") setUnread(result.count);
    }).catch(() => {});
    refresh();
    window.addEventListener("featureflow:notifications-changed", refresh);
    window.addEventListener("focus", refresh);
    const close = openNotificationStream(() => window.dispatchEvent(new Event("featureflow:notifications-changed")));
    return () => {
      active = false;
      window.removeEventListener("featureflow:notifications-changed", refresh);
      window.removeEventListener("focus", refresh);
      close?.();
    };
  }, [userId, isCompanyAccount]);

  const authScreen = authPaths.has(location.pathname);
  const productLinks = [
    ["Product", "/", FiHome],
    ["Feedback boards", user ? "/features" : "/companies?view=boards", FiMessageSquare],
    ["Roadmap", user ? "/roadmap" : "/companies?view=roadmap", FiCompass],
    ["Companies", "/companies", FiBriefcase],
    ["Changelog", user ? "/changelog" : "/companies?view=changelog", FiBookOpen],
  ];
  const workspaceLinks = [
    ...(!isCompanyAccount ? [["Workspaces", "/workspaces", FiGrid]] : []),
    ...(isCompanyAdmin ? [["Workspace dashboard", "/company/dashboard", FiInbox]] : []),
    ...(isWorkspaceAdmin ? [["Workspace settings", "/company/settings", FiSettings]] : []),
    ...(isAdmin ? [["Admin dashboard", "/admin", FiGrid]] : []),
    ...(isSuperAdmin ? [["Platform admin", "/platform-dashboard", FiGrid]] : []),
    ["Leaderboard", "/leaderboard", FiActivity],
  ];
  const currentLink = [...productLinks, ...workspaceLinks, ...accountLinks, ["Submit feedback", "/submit"]]
    .find(([, path]) => path === location.pathname)?.[0] ?? (/^\/(board|company)\//.test(location.pathname) ? "Company board" : "FeatureFlow");
  const activePanel = panel?.key === location.key ? panel.name : null;
  const open = (name) => setPanel({ key: location.key, name });
  const close = () => setPanel(null);
  const workspaces = useQuery({
    queryKey: ["navigation-workspaces", userId],
    queryFn: async () => {
      const list = await workspaceAPI.list();
      if (!Array.isArray(list)) throw new Error(list?.error || "Could not load your workspaces.");
      return list;
    },
    enabled: activePanel === "workspaces" && Boolean(userId) && !isCompanyAccount,
    staleTime: 0,
  });
  const create = user ? (isCompanyAccount ? "/company/dashboard" : "/workspaces#create-workspace") : "/register?intent=workspace";
  const themeButton = <button className="ff-icon" type="button" onClick={toggle} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>{dark ? <FiSun /> : <FiMoon />}</button>;

  useEffect(() => {
    const keydown = (event) => {
      if (authScreen || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      setPanel({ key: location.key, name: "search" });
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [authScreen, location.key]);

  function navLinks(items, icons = true) {
    return items.map(([label, path, Icon]) => {
      const current = `${location.pathname}${location.search}` === path || (!path.includes("?") && location.pathname === path && !location.search.includes("view="));
      return <Link key={path} to={path} onClick={close} className={current ? "ff-nav-active" : ""} aria-current={current ? "page" : false} title={collapsed ? label : undefined}>{icons && <Icon aria-hidden="true" />}<span>{label}</span></Link>;
    });
  }

  async function signOut() {
    const result = await logout();
    if (result.success) { close(); navigate("/"); }
    else showToast(result.error, "error");
  }

  const drawerHeading = activePanel === "search" ? "Search FeatureFlow" : activePanel === "account" ? (user?.name || "Your account") : activePanel === "workspaces" ? "Choose a workspace" : "Navigation";

  return <>
    <a className="ff-skip" href="#page-content">Skip to content</a>
    {application ? <>
      <aside className="ff-sidebar" aria-label="Workspace navigation">
        <BrandMark />
        {isCompanyAccount ? <Link className="ff-workspace-switch" to="/company/dashboard"><Avatar name={user?.name} /><span>{user?.name || "Company workspace"}</span></Link> :
          <button type="button" className="ff-workspace-switch" onClick={() => open("workspaces")} aria-label={"Choose a workspace: " + (workspace?.name || "Personal workspace")}>
            <Avatar name={workspace?.name || "Personal workspace"} />
            <span>{workspace?.name || "Personal workspace"}</span><FiChevronDown aria-hidden="true" />
          </button>}
        <nav className="ff-nav-list" aria-label="Workspace">{navLinks(workspaceLinks)}</nav>
        <nav className="ff-nav-list" aria-label="Product">{navLinks(productLinks)}</nav>
        <Link className="ff-sidebar-support" to="/contact"><FiMessageSquare aria-hidden="true" /><span>Contact support</span></Link>
      </aside>
      <header className="ff-appbar">
        <button className="ff-icon ff-desktop-toggle" type="button" onClick={onCollapse} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed}><FiSidebar /></button>
        <button className="ff-icon ff-mobile-toggle" type="button" onClick={() => open("navigation")} aria-label="Open navigation"><FiMenu /></button>
        <nav className="ff-breadcrumb" aria-label="Breadcrumb"><Link to={isCompanyAccount ? "/company/dashboard" : "/workspaces"}>{workspace?.name || "Workspace"}</Link><span aria-hidden="true">/</span><span aria-current="page">{currentLink}</span></nav>
        <div className="ff-app-actions">
          <button className="ff-icon ff-app-search" type="button" onClick={() => open("search")} aria-label="Search"><FiSearch /><span>Search</span><kbd>Ctrl K</kbd></button>
          {!isCompanyAccount && <Link className="ff-icon ff-notification" to="/notifications" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}><FiBell />{unread > 0 && <span />}</Link>}
          {themeButton}
          <button className="ff-profile" type="button" onClick={() => open("account")} aria-label={"Open profile menu for " + getInitials(user?.name || user?.email)}><Avatar name={user?.name || user?.email} /></button>
        </div>
      </header>
    </> : <header className="ff-publicbar"><div className="ff-publicbar-inner">
      <BrandMark />
      {!authScreen && <nav className="ff-public-nav" aria-label="Main navigation">{navLinks(productLinks, false)}</nav>}
      <div className="ff-public-actions">
        {themeButton}
        {!authScreen && <><Link className="ff-signin" to={user ? (isCompanyAccount ? "/company/dashboard" : "/workspaces") : "/login"}>{user ? "Open workspace" : "Sign in"}</Link><Link className="ff-button ff-button-primary ff-desktop-create" to={create}>Create workspace <FiArrowRight /></Link><button className="ff-icon ff-mobile-toggle" type="button" onClick={() => open("navigation")} aria-label="Open navigation"><FiMenu /></button></>}
      </div>
    </div></header>}
    {activePanel && <Dialog label={drawerHeading} onClose={close} variant={activePanel === "search" ? "ff-dialog-search" : "ff-drawer"}>
      <header className="ff-dialog-heading"><h2>{drawerHeading}</h2><button className="ff-icon" type="button" onClick={close} aria-label="Close"><FiX /></button></header>
      {activePanel === "search" && <form className="ff-toolbar" onSubmit={event => { event.preventDefault(); close(); navigate(`${user ? "/features" : "/companies"}?q=${encodeURIComponent(query.trim())}`); }}>
        <input autoFocus className="ff-field" type="search" value={query} onChange={event => setQuery(event.target.value)} aria-label="Search feedback or companies" placeholder={user ? "Search feedback" : "Search companies"} /><button className="ff-button ff-button-primary">Search</button>
      </form>}
      {activePanel === "navigation" && <><nav className="ff-nav-list" aria-label="Product">{navLinks(productLinks)}</nav>
        {user && <nav className="ff-nav-list" aria-label="Workspace">{navLinks(workspaceLinks)}</nav>}
        <div className="ff-toolbar"><Link className="ff-button" to="/contact" onClick={close}>Contact support</Link>
          {!user && <><Link className="ff-button" to="/login" onClick={close}>Sign in</Link><Link className="ff-button ff-button-primary" to={create} onClick={close}>Create workspace</Link></>}
        </div></>}
      {activePanel === "workspaces" && <>
        {workspaces.isPending ? <p role="status">Loading workspaces?</p> : workspaces.isError ? <p className="ff-error" role="alert">{workspaces.error.message}</p> : workspaces.data.length === 0 ? <p className="ff-muted mb-3">You have no workspaces yet.</p> : <ul className="ff-workspace-options">
          {workspaces.data.map(item => <li key={item.id}><button type="button" className="ff-button" onClick={() => { selectWorkspace(item); close(); navigate("/company/dashboard"); }}><Avatar name={item.name} /><span>{item.name}</span>{workspace?.id === item.id && <span className="ff-badge">Selected</span>}</button></li>)}
        </ul>}
        <Link className="ff-backlink" to="/workspaces" onClick={close}>Manage workspaces <FiArrowRight /></Link>
      </>}
      {activePanel === "account" && <><nav className="ff-nav-list" aria-label="Account">{navLinks(isCompanyAccount ? workspaceLinks : accountLinks)}</nav><button className="ff-button" type="button" onClick={signOut}><FiLogOut /> Sign out</button></>}
    </Dialog>}
  </>;
}
