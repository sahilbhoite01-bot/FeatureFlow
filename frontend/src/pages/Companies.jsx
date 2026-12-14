import { useSearchParams, Link } from "react-router-dom";
import { FiArrowUpRight, FiCompass, FiMessageSquare } from "react-icons/fi";
import { useCompanyDirectory } from "../context/CompanyDirectoryContext";
import { Avatar, PageHeading, SearchField, Skeleton } from "../components/Interface";

export default function Companies() {
  const { companies, loading, error } = useCompanyDirectory();
  const [params, setParams] = useSearchParams();
  const search = params.get("q") || "";
  const category = params.get("category") || "";
  const view = params.get("view");
  const categories = [...new Set(companies.map(company => company.category).filter(Boolean))].sort();
  const results = companies.filter(company =>
    (!category || company.category === category) && `${company.name} ${company.desc}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  function filter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  return <main className="ff-page">
    <PageHeading title={view === "roadmap" ? "Public roadmaps" : view === "changelog" ? "Company changelogs" : view === "boards" ? "Feedback boards" : "Companies"}
      description="Find a company to share feedback, follow its roadmap, or see what shipped." />
    <div className="ff-toolbar">
      <SearchField label="Search companies" value={search} onChange={value => filter("q", value)} />
      <select className="ff-field" aria-label="Company category" value={category} onChange={event => filter("category", event.target.value)}>
        <option value="">All categories</option>{categories.map(item => <option key={item}>{item}</option>)}
      </select>
    </div>
    {loading ? <Skeleton label="Loading companies" /> : error ? <p className="ff-empty ff-error" role="alert">{error}</p> : results.length === 0 ? <p className="ff-empty">{companies.length ? "No companies match your filters." : "No companies have published a board yet."}</p> : <div className="ff-directory">
      <div className="ff-directory-heading"><span>Company</span><span>Category</span><span>Explore</span></div>
      <ul>{results.map(company => {
        const base = company.companyIdentifier ? `/board/${encodeURIComponent(company.companyIdentifier)}` : `/company/${company.id}`;
        return <li key={company.id} className="ff-directory-row">
          <div className="ff-company-identity"><Avatar name={company.name} src={company.logo} /><div><Link to={base}>{company.name}</Link>{company.desc && <p>{company.desc}</p>}{company.hq && <small>{company.hq}</small>}</div></div>
          <div>{company.category && <span className="ff-badge">{company.category}</span>}</div>
          <div className="ff-directory-actions">
            {view === "changelog" ? <Link className="ff-button" to={`${base}/changelog`}>Changelog <FiArrowUpRight /></Link> : <>
              <Link className="ff-button" to={`/company/${company.id}/features`}><FiMessageSquare /> Feedback board</Link>
              <Link className={`ff-button ${view === "roadmap" ? "ff-button-primary" : ""}`} to={`${base}/roadmap`}><FiCompass /> Roadmap</Link>
            </>}
          </div>
        </li>;
      })}</ul>
    </div>}
  </main>;
}
