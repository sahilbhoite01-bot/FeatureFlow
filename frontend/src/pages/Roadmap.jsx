import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiArrowUp, FiColumns, FiList } from "react-icons/fi";
import { PageHeading, SearchField, Skeleton, Status, lifecycle } from "../components/Interface";
import FeatureDetailModal from "../components/FeatureDetailModal";
import useFeatureActions from "../components/useFeatureActions";
import { useAuth } from "../context/AuthContext";
import { useCompanyDirectory } from "../context/CompanyDirectoryContext";
import { useToast } from "../context/ToastContext";
import { companyAPI, featuresAPI, getRoadmapItems } from "../services/api";

const targets = {
  PENDING: ["PLANNED"], UNDER_REVIEW: ["PENDING", "PLANNED"], PLANNED: ["IN_PROGRESS"],
  IN_PROGRESS: ["PLANNED", "TESTING", "COMPLETED"], TESTING: ["IN_PROGRESS", "COMPLETED"], COMPLETED: ["IN_PROGRESS"],
};
const columns = [
  { ...lifecycle[0], values: ["PENDING", "UNDER_REVIEW"] },
  { ...lifecycle[1], values: ["PLANNED"] },
  { ...lifecycle[2], values: ["IN_PROGRESS"] },
  { ...lifecycle[3], values: ["TESTING", "COMPLETED"] },
  { ...lifecycle[4], values: ["RELEASED"] },
];
const labels = Object.fromEntries([...lifecycle, { id: "COMPLETED", label: "Completed" }].map(item => [item.id, item.label]));

export default function Roadmap() {
  const { slug, id } = useParams();
  const { user, workspace, isAdmin, isSuperAdmin, isCompanyAccount } = useAuth();
  const { companies } = useCompanyDirectory();
  const { showToast } = useToast();
  const client = useQueryClient();
  const [companyFilter, setCompanyFilter] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [sort, setSort] = useState("votes");
  const [view, setView] = useState("auto");
  const [dragged, setDragged] = useState(null);
  const [highlight, setHighlight] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [updating, setUpdating] = useState(null);
  const lock = useRef(false);
  const board = useQuery({ queryKey: ["roadmap-company", slug || id], enabled: Boolean(slug || id), queryFn: () => slug ? companyAPI.getBySlug(slug) : companyAPI.getById(id) });
  const legacyCompany = useQuery({ queryKey: ["active-company-for-roadmap", user?.id], queryFn: companyAPI.getMe, enabled: Boolean(isCompanyAccount) });
  const companyId = board.data?.id || id || companyFilter;
  const scoped = Boolean(slug || id);
  const queryKey = ["roadmap", companyId];
  const results = useQuery({
    queryKey, enabled: !scoped || Boolean(board.data?.id),
    queryFn: () => getRoadmapItems(companyId),
  });

  const features = results.data ?? [];
  const selected = features.find(item => item.id === selectedId);
  const categories = [...new Set(features.map(item => item.category).filter(Boolean))].sort();
  const filtered = features.filter(item => (!category || item.category === category) && (!priority || item.priority === priority)
    && `${item.title} ${item.description || ""}`.toLowerCase().includes(search.trim().toLowerCase()));
  filtered.sort((a, b) => sort === "newest" ? new Date(b.createdAt) - new Date(a.createdAt) : sort === "oldest" ? new Date(a.createdAt) - new Date(b.createdAt)
    : sort === "priority" ? (a.priority || "P9").localeCompare(b.priority || "P9") : (b.votes || 0) - (a.votes || 0));

  function update(idToUpdate, changes) {
    client.setQueriesData({ queryKey: ["roadmap"] }, rows => rows?.map(item => item.id === idToUpdate ? { ...item, ...changes } : item));
    client.invalidateQueries({ queryKey: ["feedback-board"] });
    client.invalidateQueries({ queryKey: ["public-feature", idToUpdate] });
  }

  const actions = useFeatureActions(update);
  const canMove = feature => Boolean(isAdmin || isSuperAdmin || (feature.companyId && ((isCompanyAccount && legacyCompany.data?.id === feature.companyId)
    || (workspace?.id === feature.companyId && ["OWNER", "ADMIN", "PRODUCT_MANAGER"].includes(workspace.role)))));

  async function move(feature, status) {
    if (lock.current || !canMove(feature) || !targets[feature.status]?.includes(status)) return;
    lock.current = true;
    setUpdating(feature.id);
    try {
      const result = await featuresAPI.updateStatus(feature.id, status);
      if (!result?.id) throw new Error(result?.error || "Could not update the status.");
      update(feature.id, result);
      showToast(`Moved to ${labels[status]}.`, "success");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      lock.current = false;
      setUpdating(null);
    }
  }

  function allowDrop(event, column) {
    if (!dragged || !column.values.some(status => targets[dragged.status]?.includes(status))) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setHighlight(column.id);
  }

  function drop(event, column) {
    event.preventDefault();
    const status = column.values.find(value => targets[dragged?.status]?.includes(value));
    if (dragged && status) move(dragged, status);
    setDragged(null);
    setHighlight(null);
  }

  return <main className="ff-page ff-roadmap-page">
    {scoped && <Link className="ff-backlink" to={slug ? `/board/${slug}` : `/company/${id}`}><FiArrowLeft /> Company overview</Link>}
    <PageHeading title={board.data?.companyName ? `${board.data.companyName} roadmap` : "Roadmap"} description="Follow feature requests from initial suggestion through release." />
    <div className="ff-toolbar">
      <SearchField label="Search roadmap" value={search} onChange={setSearch} />
      {!scoped && <select className="ff-field" aria-label="Company" value={companyFilter} onChange={event => { setCompanyFilter(event.target.value); setCategory(""); }}><option value="">All companies</option>{companies.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>}
      <select className="ff-field" aria-label="Category" value={category} onChange={event => setCategory(event.target.value)}><option value="">All categories</option>{categories.map(value => <option key={value}>{value}</option>)}</select>
      <select className="ff-field" aria-label="Priority" value={priority} onChange={event => setPriority(event.target.value)}><option value="">All priorities</option>{["P0", "P1", "P2", "P3"].map(value => <option key={value}>{value}</option>)}</select>
      <select className="ff-field" aria-label="Sort roadmap" value={sort} onChange={event => setSort(event.target.value)}><option value="votes">Most votes</option><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="priority">Priority</option></select>
      <div className="ff-view-toggle"><button className="ff-icon" aria-label="Board view" aria-pressed={view === "board"} onClick={() => setView("board")}><FiColumns /></button><button className="ff-icon" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")}><FiList /></button></div>
    </div>
    {scoped && (board.isError || (board.isSuccess && !board.data?.id)) ? <p role="alert" className="ff-empty ff-error">This company roadmap is unavailable.</p>
      : results.isPending ? <Skeleton label="Loading roadmap" />
      : results.isError ? <div role="alert" className="ff-empty ff-error"><p>{results.error.message}</p><button type="button" className="ff-button mt-3" onClick={() => results.refetch()}>Retry</button></div>
      : <div className="ff-kanban" data-view={view} aria-label="Roadmap stages" tabIndex={0}>
        {columns.map(column => {
          const entries = filtered.filter(item => column.values.includes(item.status));
          return <section key={column.id} className="ff-kanban-column" data-highlight={highlight === column.id} onDragOver={event => allowDrop(event, column)} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHighlight(null); }} onDrop={event => drop(event, column)}>
            <h2><Status value={column.id} /><span className="ff-mono">{entries.length}</span></h2>
            {entries.length === 0 ? <p className="ff-kanban-empty">No items</p> : <ul>{entries.map(feature => <li key={feature.id} className="ff-kanban-item" draggable={canMove(feature) && !updating && Boolean(targets[feature.status]?.length)}
              onDragStart={event => { event.dataTransfer.setData("text/plain", String(feature.id)); event.dataTransfer.effectAllowed = "move"; setDragged(feature); }}
              onDragEnd={() => { setDragged(null); setHighlight(null); }}>
              <button className="ff-kanban-title" type="button" onClick={() => setSelectedId(feature.id)}>{feature.title}</button>
              <div className="ff-kanban-meta"><span>{feature.category}</span><span><FiArrowUp aria-hidden="true" /> {feature.votes ?? 0} votes</span></div>
              {feature.status !== column.id && <Status value={feature.status} />}
              {canMove(feature) && targets[feature.status]?.length > 0 && <select className="ff-field ff-status-select" value="" disabled={Boolean(updating)} aria-label={`Move ${feature.title}`} onChange={event => move(feature, event.target.value)}><option value="">Move to…</option>{targets[feature.status].map(value => <option key={value} value={value}>{labels[value]}</option>)}</select>}
              {feature.status === "COMPLETED" && canMove(feature) && !isAdmin && !isSuperAdmin && <Link className="ff-backlink mt-2" to="/company/dashboard">Publish from dashboard</Link>}
            </li>)}</ul>}
          </section>;
        })}
      </div>}
    {selected && <FeatureDetailModal feature={selected} onClose={() => setSelectedId(null)} onVote={actions.vote} hasVoted={actions.hasVoted(selected.id)} actions={user && !isCompanyAccount ? actions : undefined} />}
  </main>;
}
