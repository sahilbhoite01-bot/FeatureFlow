import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Avatar, PageHeading, SearchField, Skeleton } from "../components/Interface";
import { userAPI } from "../services/api";

export default function Leaderboard() {
  const [result, setResult] = useState(null);
  const [search, setSearch] = useState("");
  useEffect(() => {
    let active = true;
    userAPI.getLeaderboard().then(data => { if (active) setResult(data); }).catch(() => {
      if (active) setResult({ error: "Could not load contributors." });
    });
    return () => { active = false; };
  }, []);

  const contributors = Array.isArray(result) ? result.map((entry, index) => ({ ...entry, rank: index + 1 })) : [];
  const matches = contributors.filter(entry => (entry.name || "Anonymous").toLowerCase().includes(search.trim().toLowerCase()));

  return <main className="ff-page ff-page-narrow">
    <PageHeading title="Leaderboard" description="Community contributors ranked by the votes their feature requests received." />
    <div className="ff-toolbar"><SearchField label="Search contributors" value={search} onChange={setSearch} /></div>
    {!result ? <Skeleton label="Loading contributors" /> : result.error ? <p className="ff-empty ff-error" role="alert">{result.error}</p> : matches.length === 0 ? <p className="ff-empty">{contributors.length ? "No contributors match your search." : "No contributions yet."}</p> : <table className="ff-ranking">
      <thead><tr><th scope="col">Rank</th><th scope="col">Contributor</th><th scope="col">Requests</th><th scope="col">Votes</th></tr></thead>
      <tbody>{matches.map(entry => <tr key={entry.userId}><td className="ff-mono">{entry.rank}</td><th scope="row"><Link to={`/user/${entry.userId}`}><Avatar name={entry.name} />{entry.name || "Anonymous"}</Link></th><td className="ff-mono">{entry.totalFeatures ?? 0}</td><td className="ff-mono">{entry.totalVotes ?? 0}</td></tr>)}</tbody>
    </table>}
  </main>;
}
