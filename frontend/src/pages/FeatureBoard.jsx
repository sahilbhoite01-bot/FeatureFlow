import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { FiArrowLeft, FiArrowRight, FiArrowUp, FiPlus } from "react-icons/fi";
import FeatureDetailModal from "../components/FeatureDetailModal";
import EditFeatureModal from "../components/EditFeatureModal";
import { PageHeading, SearchField, Skeleton, Status, lifecycle } from "../components/Interface";
import useFeatureActions from "../components/useFeatureActions";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useCompanyDirectory } from "../context/CompanyDirectoryContext";
import { companyAPI, featuresAPI } from "../services/api";

const pageSize = 20;
const priorities = ["P0", "P1", "P2", "P3"];
const usualCategories = ["Feature", "UI/UX", "Bug", "Enhancement", "Performance", "Security", "Integration"];

export default function FeatureBoard() {
  const { id: companyId } = useParams();
  const { companies } = useCompanyDirectory();
  const { user, isCompanyAccount } = useAuth();
  const { showToast } = useToast();
  const client = useQueryClient();
  const [params, setParams] = useSearchParams();
  const search = params.get("q") || "";
  const category = params.get("category") || "";
  const status = params.get("status") || "";
  const priority = params.get("priority") || "";
  const sort = params.get("sort") || "votes";
  const companyFilter = companyId || params.get("company") || "";
  const page = Math.max(0, Number.parseInt(params.get("page"), 10) || 0);
  const featureId = Number(params.get("feature"));
  const [editing, setEditing] = useState(null);

  const company = useQuery({ queryKey: ["public-company", companyId], queryFn: () => companyAPI.getById(companyId), enabled: Boolean(companyId) });
  const boardName = company.data?.companyName || companies.find(item => item.id === Number(companyId))?.name;
  const listingKey = ["feedback-board", companyFilter, search, category, status, priority, sort, page];
  const listing = useQuery({
    queryKey: listingKey,
    retry: false,
    queryFn: async () => {
      const filters = Object.fromEntries(Object.entries({ companyId: companyFilter, search, category, status, priority, sort, page, size: pageSize }).filter(([, value]) => value !== ""));
      const data = await featuresAPI.getAll(filters);
      if (!Array.isArray(data)) throw new Error(data?.error || "Could not load feedback.");
      return data;
    },
  });
  const features = listing.data ?? [];
  const detailKey = ["public-feature", featureId, companyId];
  const detail = useQuery({
    queryKey: detailKey, enabled: featureId > 0, retry: false,
    queryFn: async () => {
      const data = await featuresAPI.getById(featureId);
      if (!data?.id || (companyId && Number(companyId) !== data.companyId)) throw new Error("This feature is unavailable on this board.");
      return data;
    },
  });
  const selected = detail.isError ? null : (detail.data || features.find(item => item.id === featureId));
  const categories = [...new Set([...usualCategories, ...features.map(feature => feature.category).filter(Boolean), ...(category ? [category] : [])])].sort();

  function change(key, value) {
    const next = new URLSearchParams(params);
    if (!value) next.delete(key);
    else next.set(key, value);
    if (key !== "page" && key !== "feature") next.delete("page");
    setParams(next, { replace: key !== "feature" });
  }

  function updateFeature(id, changes) {
    client.setQueriesData({ queryKey: ["feedback-board"] }, rows => rows?.map(row => row.id === id ? { ...row, ...changes } : row));
    client.setQueriesData({ queryKey: ["public-feature", id] }, row => row ? { ...row, ...changes } : row);
  }

  const actions = useFeatureActions(updateFeature);

  async function save(form) {
    try {
      const result = await featuresAPI.update(editing.id, form);
      if (!result?.id) throw new Error(result?.error || "Could not update the feature.");
      updateFeature(editing.id, result);
      client.invalidateQueries({ queryKey: ["feedback-board"] });
      setEditing(null);
      showToast("Feature updated.", "success");
    } catch (error) { showToast(error.message, "error"); }
  }

  async function remove(id) {
    if (!window.confirm("Delete this feature request?")) return;
    try {
      const result = await featuresAPI.delete(id);
      if (!result || result.error) throw new Error(result?.error || "Could not delete the feature.");
      change("feature", "");
      client.invalidateQueries({ queryKey: ["feedback-board"] });
      showToast("Feature deleted.", "success");
    } catch (error) { showToast(error.message, "error"); }
  }

  return <main className="ff-page">
    {companyId && <Link className="ff-backlink" to={`/company/${companyId}`}><FiArrowLeft /> Company overview</Link>}
    <PageHeading title={boardName ? `${boardName} feedback` : "Feature Board"} description="Browse feature requests, share ideas, and vote for the improvements you want to see.">
      <Link className="ff-button ff-button-primary" to={`/submit${companyId ? `?company=${companyId}` : ""}`}><FiPlus /> Submit feedback</Link>
    </PageHeading>
    <div className="ff-toolbar">
      <SearchField label="Search features" value={search} onChange={value => change("q", value)} />
      <select className="ff-field" aria-label="Category" value={category} onChange={event => change("category", event.target.value)}><option value="">All categories</option>{categories.map(item => <option key={item}>{item}</option>)}</select>
      <select className="ff-field" aria-label="Status" value={status} onChange={event => change("status", event.target.value)}><option value="">All statuses</option>{lifecycle.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}<option value="UNDER_REVIEW">Under review</option><option value="COMPLETED">Completed</option><option value="REJECTED">Rejected</option><option value="DUPLICATE">Duplicate</option><option value="ARCHIVED">Archived</option></select>
      <select className="ff-field" aria-label="Priority" value={priority} onChange={event => change("priority", event.target.value)}><option value="">All priorities</option>{priorities.map(item => <option key={item}>{item}</option>)}</select>
      {!companyId && companies.length > 0 && <select className="ff-field" aria-label="Company" value={companyFilter} onChange={event => change("company", event.target.value)}><option value="">All companies</option>{companies.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>}
      <select className="ff-field" aria-label="Sort feedback" value={sort} onChange={event => change("sort", event.target.value)}><option value="votes">Most votes</option><option value="date">Newest</option><option value="progress">Most progress</option></select>
    </div>
    {listing.isPending ? <Skeleton label="Loading requests" /> : listing.isError ? <div className="ff-empty" role="alert"><p className="ff-error">{listing.error.message}</p><button className="ff-button mt-3" type="button" onClick={() => listing.refetch()}>Retry</button></div> : features.length === 0 ? <p className="ff-empty">{page ? "No more requests." : "No requests match these filters."}</p> : <div className="ff-feedback">
      <div className="ff-feedback-heading"><span>Votes</span><span>Feature request</span><span>Status</span></div>
      <ul>{features.map(feature => <li key={feature.id} className="ff-feedback-row">
        <button className="ff-button ff-vote" type="button" aria-label={`Vote for ${feature.title}, ${feature.votes ?? 0} votes`} aria-pressed={actions.hasVoted(feature.id)} disabled={actions.hasVoted(feature.id) || actions.votePending(feature.id)} onClick={() => actions.vote(feature.id)}><FiArrowUp />{feature.votes ?? 0}</button>
        <button type="button" className="ff-feedback-title" onClick={() => change("feature", feature.id)}>
          <strong>{feature.title}</strong>{feature.description && <span>{feature.description}</span>}{feature.category && <small>{feature.category}</small>}
        </button>
        <Status value={feature.status} />
      </li>)}</ul>
    </div>}
    {(page > 0 || features.length === pageSize) && <div className="ff-toolbar ff-pagination"><button type="button" className="ff-button" onClick={() => change("page", page - 1)} disabled={page === 0}><FiArrowLeft /> Previous</button><span>Page {page + 1}</span><button type="button" className="ff-button" onClick={() => change("page", page + 1)} disabled={features.length < pageSize}>Next <FiArrowRight /></button></div>}
    {featureId > 0 && detail.isError && <div className="ff-empty" role="alert">{detail.error.message} <button className="ff-button" type="button" onClick={() => change("feature", "")}>Dismiss</button></div>}
    {selected && <FeatureDetailModal feature={selected} onClose={() => change("feature", "")} onVote={actions.vote} hasVoted={actions.hasVoted(selected.id)} actions={user && !isCompanyAccount ? actions : undefined}
      isOwner={Boolean(user && !isCompanyAccount && user.id === selected.userId)} onEdit={() => { setEditing(selected); change("feature", ""); }} onDelete={() => remove(selected.id)} />}
    {editing && <EditFeatureModal feature={editing} onClose={() => setEditing(null)} onSave={save} />}
  </main>;
}
