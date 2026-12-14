import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi";
import { companyAPI, featuresAPI } from "../services/api";
import { PageHeading, Skeleton, Status } from "../components/Interface";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "long" });

export default function Changelog() {
  const { slug, id } = useParams();
  const [releases, setReleases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [boardName, setBoardName] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const company = slug ? await companyAPI.getBySlug(slug) : id ? await companyAPI.getById(id) : null;
        if ((slug || id) && !company?.id) throw new Error("Public board not found.");
        const result = await featuresAPI.getChangelog(company?.id);
        if (!Array.isArray(result)) throw new Error(result?.error || "Could not load the changelog.");
        if (!active) return;
        setBoardName(company?.companyName || "");
        setReleases(result.filter(item => item.releasedAt || item.status === "RELEASED"));
        setCategory("");
      } catch (failure) {
        if (active) setError(failure.message || "Could not load the changelog.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [slug, id]);

  const categories = [...new Set(releases.map(release => release.category).filter(Boolean))].sort();
  const filtered = category ? releases.filter(release => release.category === category) : releases;

  return <main className="ff-page ff-page-narrow">
    {(slug || id) && <Link className="ff-backlink" to={slug ? `/board/${slug}` : `/company/${id}`}><FiArrowLeft /> Company overview</Link>}
    <PageHeading title={`${boardName || "Product"} Changelog`} description="Release notes for published roadmap items." />
    {categories.length > 0 && <div className="ff-toolbar"><select className="ff-field" aria-label="Release category" value={category} onChange={event => setCategory(event.target.value)}><option value="">All categories</option>{categories.map(item => <option key={item}>{item}</option>)}</select></div>}
    {loading ? <Skeleton label="Loading releases" /> : error ? <p role="alert" className="ff-empty ff-error">{error}</p> : filtered.length === 0 ? <p className="ff-empty">No releases have been published yet.</p> : <ol className="ff-timeline">
      {filtered.map(feature => <li key={feature.id}>
        <div className="ff-timeline-date">{feature.releasedAt && <time dateTime={feature.releasedAt}>{dateFormat.format(new Date(feature.releasedAt))}</time>}</div>
        <article>
          <div className="ff-release-meta"><Status value="RELEASED" />{feature.category && <span className="ff-badge">{feature.category}</span>}</div>
          <h2>{feature.title}</h2>
          <p>{feature.releaseNotes || feature.description}</p>
          <Link className="ff-backlink" to={`${feature.companyId || id ? `/company/${feature.companyId || id}/features` : "/features"}?feature=${feature.id}`}>View feature <FiArrowUpRight /></Link>
        </article>
      </li>)}
    </ol>}
  </main>;
}
