import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { COMPANY_DIRECTORY_QUERY } from "../context/CompanyDirectoryContext";
import { useAuth } from "../context/AuthContext";
import { workspaceAPI } from "../services/api";

const TEAM_ROLES = {
  ADMIN: "Admin",
  PRODUCT_MANAGER: "Product manager",
  MODERATOR: "Moderator",
  VIEWER: "Viewer",
};
const MEMBER_ROLES = { OWNER: "Owner", ...TEAM_ROLES };
const inputClass = "w-full rounded-lg border border-line bg-canvas px-3 py-2";
const actionClass = "rounded-lg bg-mint px-4 py-2 font-medium disabled:opacity-60";

export default function Workspaces() {
  const { workspace, selectWorkspace, isCompanyAccount } = useAuth();
  const queryClient = useQueryClient();
  const [list, setList] = useState([]);
  const [members, setMembers] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [teamWorkspace, setTeamWorkspace] = useState(null);

  useEffect(() => {
    let active = true;
    if (isCompanyAccount) return undefined;
    workspaceAPI.list().then(data => {
      if (!active) return;
      if (Array.isArray(data)) setList(data);
      else setError(data.error || "Workspaces could not be loaded.");
    }).catch(() => {
      if (active) setError("Workspaces could not be loaded.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [isCompanyAccount]);

  const loadMembers = useCallback(async (id) => {
    const data = await workspaceAPI.members(id);
    if (Array.isArray(data)) setMembers(data);
    else setError(data.error || "Team members could not be loaded.");
  }, []);

  async function openTeam(selection) {
    setTeamWorkspace(selection);
    setMembers([]);
    setError("");
    try {
      await loadMembers(selection.id);
    } catch {
      setError("Team members could not be loaded.");
    }
  }

  async function run(action) {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await action();
    } catch {
      setError("The request could not be completed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function create(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    run(async () => {
      const result = await workspaceAPI.create(fields);
      if (!result.id) {
        setError(result.error || "Could not create the workspace.");
        return;
      }
      setList(previous => [...previous, result]);
      queryClient.invalidateQueries({ queryKey: COMPANY_DIRECTORY_QUERY });
      selectWorkspace(result);
      form.reset();
      setNotice("Workspace created.");
    });
  }

  function invite(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    run(async () => {
      const result = await workspaceAPI.invite(teamWorkspace.id, fields);
      if (!result.success) {
        setError(result.error || "The invitation could not be created.");
        return;
      }
      form.reset();
      setNotice("Invitation created. It expires in 48 hours.");
    });
  }

  function changeRole(member, role) {
    run(async () => {
      const result = await workspaceAPI.changeRole(teamWorkspace.id, member.id, role);
      if (!result.success) {
        setError(result.error || "The role could not be updated.");
        return;
      }
      await loadMembers(teamWorkspace.id);
    });
  }

  function remove(member) {
    if (!window.confirm(`Remove ${member.name} from this workspace?`)) return;
    run(async () => {
      const result = await workspaceAPI.removeMember(teamWorkspace.id, member.id);
      if (!result.success) {
        setError(result.error || "The member could not be removed.");
        return;
      }
      await loadMembers(teamWorkspace.id);
    });
  }

  if (isCompanyAccount) return <Navigate to="/company/dashboard" replace />;

  const canInvite = teamWorkspace && ["OWNER", "ADMIN"].includes(teamWorkspace.role);
  return (
    <main className="min-h-screen bg-canvas px-4 pt-9 pb-16 text-ink">
      <div className="mx-auto max-w-4xl space-y-8">
        <h1 className="text-3xl font-semibold">Workspaces</h1>
        {error && <p role="alert" className="rounded-lg border border-rose-800 p-3 text-danger">{error}</p>}
        {notice && <p role="status" className="text-success">{notice}</p>}
        <section className="rounded-lg border border-line bg-surface p-5">
          {loading && <p role="status">Loading workspaces…</p>}
          {!loading && list.length === 0 && <p>You can create a workspace after verifying your email.</p>}
          {list.map(item => (
            <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3 last:border-0">
              <div>
                <h2 className="font-semibold">{item.name}</h2>
                <p className="text-sm text-secondary">{MEMBER_ROLES[item.role]}{workspace?.id === item.id ? " · Selected" : ""}</p>
              </div>
              <div className="flex flex-wrap gap-3 text-sm">
                <Link onClick={() => selectWorkspace(item)} to="/company/dashboard" className="text-accent underline">Open dashboard</Link>
                <Link to={`/board/${item.slug}`} className="text-accent underline">Public board</Link>
                <button onClick={() => openTeam(item)} className="text-accent underline">Team</button>
              </div>
            </article>
          ))}
        </section>
        <form id="create-workspace" className="space-y-4 rounded-lg border border-line bg-surface p-5" onSubmit={create}>
          <h2 className="text-xl font-semibold">Create a workspace</h2>
          <label className="block space-y-1">Workspace name
            <input className={inputClass} name="name" required maxLength={255} />
          </label>
          <label className="block space-y-1">Board address
            <input className={inputClass} name="slug" required minLength={3} maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="your-product" />
            <span className="block text-sm text-secondary">Use lowercase letters, numbers and hyphens.</span>
          </label>
          <button type="submit" className={actionClass} disabled={busy}>Create workspace</button>
          <Link to="/verify-email" className="ml-4 text-accent underline">Resend verification</Link>
        </form>
        {teamWorkspace && (
          <section className="space-y-4 rounded-lg border border-line bg-surface p-5">
            <h2 className="text-xl font-semibold">{teamWorkspace.name} team</h2>
            {members.length === 0 && <p className="text-secondary">No team members to display.</p>}
            {members.map(member => (
              <div key={member.id} className="flex flex-wrap items-center gap-3 border-b border-line pb-3">
                <span className="min-w-40">{member.name}</span>
                {member.email && <span className="text-sm text-secondary">{member.email}</span>}
                {teamWorkspace.role === "OWNER" ? (
                  <>
                    <select aria-label={`Role for ${member.name}`} className="rounded-md bg-canvas p-2"
                      value={member.role} disabled={busy} onChange={event => changeRole(member, event.target.value)}>
                      {Object.entries(MEMBER_ROLES).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
                    </select>
                    <button disabled={busy} onClick={() => remove(member)} className="text-danger underline">Remove</button>
                  </>
                ) : <span>{MEMBER_ROLES[member.role]}</span>}
              </div>
            ))}
            {canInvite && (
              <form onSubmit={invite} className="grid gap-3 sm:grid-cols-2">
                <label>Invite by email<input className={inputClass} type="email" name="email" required /></label>
                <label>Workspace role
                  <select className={inputClass} name="role" defaultValue="PRODUCT_MANAGER">
                    {Object.entries(TEAM_ROLES).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
                  </select>
                </label>
                <button className={actionClass} disabled={busy} type="submit">Send invitation</button>
              </form>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
