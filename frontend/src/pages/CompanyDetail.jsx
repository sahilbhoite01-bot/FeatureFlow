import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { FiArrowLeft, FiArrowUpRight, FiPlus, FiStar } from "react-icons/fi";
import { Avatar, PageHeading, Skeleton, Status } from "../components/Interface";
import { companyProfile } from "../context/CompanyDirectoryContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { companyAPI, featuresAPI, reviewsAPI } from "../services/api";

export default function CompanyDetail() {
  const { id, slug } = useParams();
  const { user, isCompanyAccount } = useAuth();
  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();
  const tab = params.get("view") === "reviews" ? "reviews" : "overview";
  const [reviewOpen, setReviewOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const companyResult = useQuery({
    queryKey: ["company-profile", slug || id],
    queryFn: async () => {
      const data = slug ? await companyAPI.getBySlug(slug) : await companyAPI.getById(id);
      if (!data?.id) throw new Error(data?.error || "Company not found.");
      return companyProfile(data);
    },
  });
  const company = companyResult.data;
  const requests = useQuery({
    queryKey: ["company-top-requests", company?.id],
    enabled: Boolean(company),
    queryFn: () => featuresAPI.getAll({ companyId: company.id, size: 5, sort: "votes" }),
  });
  const reviews = useQuery({
    queryKey: ["company-reviews", company?.id],
    enabled: Boolean(company) && tab === "reviews",
    queryFn: () => reviewsAPI.getReviews(company.id),
  });

  async function review(event) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const comment = String(fields.get("comment")).trim();
    if (!comment) { setReviewError("Enter a comment before submitting."); return; }
    setBusy(true);
    setReviewError("");
    try {
      const result = await reviewsAPI.addReview({ companyId: company.id, rating: Number(fields.get("rating")), comment });
      if (!result?.id) throw new Error(result?.error || "Could not submit your review.");
      setReviewOpen(false);
      reviews.refetch();
      showToast("Review submitted.", "success");
    } catch (error) { setReviewError(error.message); }
    finally { setBusy(false); }
  }

  if (companyResult.isPending) return <main className="ff-page"><Skeleton label="Loading company" /></main>;
  if (companyResult.isError) return <main className="ff-page"><PageHeading title="Company unavailable" /><p role="alert" className="ff-error">{companyResult.error.message}</p><Link className="ff-backlink mt-4" to="/companies"><FiArrowLeft /> Companies</Link></main>;

  const base = company.companyIdentifier ? `/board/${encodeURIComponent(company.companyIdentifier)}` : `/company/${company.id}`;
  const board = `/company/${company.id}/features`;
  const reviewList = Array.isArray(reviews.data) ? reviews.data : [];
  const requestsList = Array.isArray(requests.data) ? requests.data : [];

  return <main className="ff-page">
    <Link className="ff-backlink" to="/companies"><FiArrowLeft /> Companies</Link>
    <header className="ff-company-heading">
      <Avatar src={company.logo} name={company.name} />
      <div><PageHeading title={company.name} description={company.desc} /><div className="ff-release-meta">
        {company.category && <span className="ff-badge">{company.category}</span>}
        {company.hq && <span className="ff-badge">{company.hq}</span>}
        {/^https?:\/\//i.test(company.website || "") && <a className="ff-backlink" href={company.website} target="_blank" rel="noreferrer">Website <FiArrowUpRight /></a>}
      </div></div>
      <Link className="ff-button ff-button-primary" to={`/submit?company=${company.id}`}><FiPlus /> Submit feedback</Link>
    </header>
    <nav className="ff-tabs" aria-label="Company">
      <button type="button" aria-current={tab === "overview" ? "page" : undefined} onClick={() => setParams({})}>Overview</button>
      <Link to={board}>Feature requests</Link>
      <Link to={`${base}/roadmap`}>Roadmap</Link>
      <Link to={`${base}/changelog`}>Read changelog</Link>
      <button type="button" aria-current={tab === "reviews" ? "page" : undefined} onClick={() => setParams({ view: "reviews" })}>Community reviews</button>
    </nav>
    {tab === "overview" ? <section>
      <div className="ff-section-heading"><h2>Popular feature requests</h2><Link className="ff-backlink" to={board}>View feedback board <FiArrowUpRight /></Link></div>
      {requests.isPending ? <Skeleton label="Loading feature requests" /> : requests.isError || requests.data?.error ? <p className="ff-empty ff-error" role="alert">Could not load feature requests.</p> : requestsList.length === 0 ? <p className="ff-empty">No feature requests yet.</p> : <ul className="ff-company-requests">{requestsList.map(item => <li key={item.id}><Link to={`${board}?feature=${item.id}`}><strong>{item.title}</strong><span className="ff-mono ff-muted">{item.votes ?? 0} votes</span><Status value={item.status} /></Link></li>)}</ul>}
    </section> : <section>
      <div className="ff-section-heading"><h2>Community reviews</h2>{user && !isCompanyAccount ? <button className="ff-button" onClick={() => setReviewOpen(!reviewOpen)}>{reviewOpen ? "Cancel review" : "Write a review"}</button> : !user && <Link className="ff-button" to="/login">Sign in to review</Link>}</div>
      {reviewOpen && <form onSubmit={review} className="ff-form-section mb-5">
        <label className="ff-label">Rating<select className="ff-field" name="rating" defaultValue="5">{[5, 4, 3, 2, 1].map(value => <option key={value} value={value}>{value} / 5</option>)}</select></label>
        <label className="ff-label">Comment<textarea className="ff-field" name="comment" rows={4} required /></label>
        {reviewError && <p role="alert" className="ff-error">{reviewError}</p>}
        <button className="ff-button ff-button-primary mt-3" disabled={busy}>{busy ? "Submitting…" : "Submit review"}</button>
      </form>}
      {reviews.isPending ? <Skeleton label="Loading reviews" /> : reviews.isError || reviews.data?.error ? <p className="ff-empty ff-error" role="alert">Could not load reviews.</p> : reviewList.length === 0 ? <p className="ff-empty">No reviews yet.</p> : <ul className="ff-review-list">{reviewList.map(item => <li key={item.id}>
        <div className="ff-company-identity"><Avatar name={item.userName || item.user} /><strong>{item.userName || item.user || "Anonymous"}</strong><span className="ff-badge" aria-label={`${item.rating} out of 5 stars`}><FiStar />{item.rating}/5</span></div>
        <p>{item.comment || item.review}</p>{item.createdAt && <time className="ff-mono ff-muted" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString()}</time>}
      </li>)}</ul>}
    </section>}
  </main>;
}
