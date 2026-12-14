import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import { PageHeading, Skeleton, Status } from "../components/Interface";
import { adminAPI } from "../services/api";

const metrics = [
  ["Total users", "totalUsers"], ["Feature requests", "totalFeatures"], ["Pending requests", "pendingFeatures"], ["Votes cast", "totalVotes"],
];

export default function AdminDashboard() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    Promise.all([adminAPI.getStats(), adminAPI.getRecentActivity()]).then(([stats, activity]) => {
      if (!active) return;
      if (stats?.error || !Array.isArray(activity)) throw new Error("Could not load platform activity.");
      setResult({ stats, activity });
    }).catch(failure => { if (active) setError(failure.message || "Could not load the admin overview."); });
    return () => { active = false; };
  }, []);

  return <main className="ff-page">
    <PageHeading title="Admin overview" description="Platform activity and community feedback at a glance."><Link className="ff-button" to="/roadmap">Open roadmap <FiArrowUpRight /></Link></PageHeading>
    {error ? <p className="ff-empty ff-error" role="alert">{error}</p> : !result ? <Skeleton label="Loading platform activity" /> : <>
      <dl className="ff-admin-metrics">{metrics.map(([label, key]) => <div key={key}><dt>{label}</dt><dd>{typeof result.stats?.[key] === "number" ? result.stats[key].toLocaleString() : "—"}</dd></div>)}</dl>
      <div className="ff-section-heading"><h2>Recent activity</h2></div>
      {result.activity.length === 0 ? <p className="ff-empty">No recent feature activity.</p> : <ul className="ff-company-requests">{result.activity.map(item => <li key={item.id}>
        <Link to={`${item.companyId ? `/company/${item.companyId}/features` : "/features"}?feature=${item.id}`}>
          <strong>{item.title}</strong>{item.createdAt && <time className="ff-mono ff-muted" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString()}</time>}<Status value={item.status} />
        </Link>
      </li>)}</ul>}
    </>}
  </main>;
}
