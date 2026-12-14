import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FiArrowRight, FiPlus } from "react-icons/fi";
import { Avatar, PageHeading, Status } from "../components/Interface";
import { useCompanyDirectory } from "../context/CompanyDirectoryContext";
import { companyAPI, featuresAPI } from "../services/api";

const categories = ["Feature", "UI/UX", "Bug", "Enhancement", "Performance", "Security", "Integration"];
const priorities = [["P2", "Normal"], ["P1", "High"], ["P0", "Critical"]];

export default function SubmitFeature() {
  const navigate = useNavigate();
  const client = useQueryClient();
  const [params] = useSearchParams();
  const { companies, loading, error: directoryError } = useCompanyDirectory();
  const [form, setForm] = useState({ title: "", description: "", category: "Feature", companyId: params.get("company") || "", priority: "P2" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState(null);
  const [similar, setSimilar] = useState([]);
  const lock = useRef(false);
  const matched = companies.find(company => company.id === Number(form.companyId));
  const companyLookup = useQuery({
    queryKey: ["public-company", form.companyId],
    queryFn: () => companyAPI.getById(form.companyId),
    enabled: Boolean(form.companyId && !matched),
  });
  const selected = matched || (companyLookup.data?.id ? { name: companyLookup.data.companyName, logo: companyLookup.data.logo } : null);

  useEffect(() => {
    let active = true;
    setSimilar([]);
    if (!form.companyId || form.title.trim().length < 3) return undefined;
    const timer = setTimeout(() => {
      featuresAPI.getAll({ companyId: form.companyId, search: form.title, size: 4 }).then(rows => {
        if (active && Array.isArray(rows)) setSimilar(rows);
      }).catch(() => {});
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [form.companyId, form.title]);

  function field(event) {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
    setErrors(previous => ({ ...previous, [name]: "", submit: "" }));
  }

  async function submit(event) {
    event.preventDefault();
    if (lock.current || completed) return;
    const title = form.title.trim();
    const description = form.description.trim();
    const next = {};
    if (title.length < 5 || title.length > 255) next.title = "Enter a title between 5 and 255 characters.";
    if (description.length < 10 || description.length > 2000) next.description = "Enter a description between 10 and 2,000 characters.";
    if (!form.companyId) next.companyId = "Select the company that should receive your feedback.";
    setErrors(next);
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0];
      event.currentTarget.elements.namedItem(first)?.focus();
      return;
    }
    lock.current = true;
    setBusy(true);
    try {
      const response = await featuresAPI.create({ ...form, title, description, companyId: Number(form.companyId) });
      if (!response?.id) throw new Error(response?.error || "Could not submit feedback.");
      setCompleted(response);
      client.invalidateQueries({ queryKey: ["feedback-board"] });
      client.invalidateQueries({ queryKey: ["roadmap"] });
    } catch (error) { setErrors({ submit: error.message }); }
    finally { lock.current = false; setBusy(false); }
  }

  return <main className="ff-page">
    <PageHeading title="Submit feedback" description="Tell the product team what you need and how it would help." />
    {completed ? <section className="ff-form-section" aria-label="Feedback submitted"><p role="status">Your request was submitted.</p><Link className="ff-button ff-button-primary mt-4" to={`/company/${form.companyId}/features?feature=${completed.id}`}>View your request <FiArrowRight /></Link></section> : <div className="ff-submission">
      <form className="ff-form-section" onSubmit={submit} noValidate>
        <label className="ff-label" htmlFor="feedback-company">Company</label>
        <select className="ff-field" id="feedback-company" name="companyId" value={form.companyId} onChange={field} aria-invalid={Boolean(errors.companyId)} aria-describedby={errors.companyId ? "feedback-company-error" : undefined} required>
          <option value="">{loading ? "Loading companies…" : "Select a company"}</option>
          {companies.map(company => <option key={company.id} value={company.id}>{company.name}</option>)}
          {form.companyId && !matched && <option value={form.companyId}>{selected?.name || "Selected company"}</option>}
        </select>
        {(errors.companyId || directoryError) && <p id="feedback-company-error" className="ff-error">{errors.companyId || directoryError}</p>}
        <label className="ff-label" htmlFor="feedback-title">Feature title</label>
        <input className="ff-field" id="feedback-title" name="title" value={form.title} onChange={field} placeholder="A short, specific summary" minLength={5} maxLength={255} required aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "feedback-title-error" : undefined} />
        {errors.title && <p className="ff-error" id="feedback-title-error">{errors.title}</p>}
        {similar.length > 0 && <div className="ff-similar"><strong>Similar requests</strong>{similar.map(item => <Link key={item.id} to={`/company/${form.companyId}/features?feature=${item.id}`}>{item.title} <FiArrowRight /></Link>)}</div>}
        <label className="ff-label" htmlFor="feedback-description">Description</label>
        <textarea className="ff-field" id="feedback-description" name="description" rows={6} value={form.description} onChange={field} placeholder="Describe what you want to do and where you get stuck." minLength={10} maxLength={2000} required aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? "feedback-description-error" : undefined} />
        {errors.description && <p className="ff-error" id="feedback-description-error">{errors.description}</p>}
        <div className="ff-form-columns">
          <label className="ff-label">Category<select className="ff-field" name="category" value={form.category} onChange={field}>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
          <label className="ff-label">Priority<select className="ff-field" name="priority" value={form.priority} onChange={field}>{priorities.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        </div>
        {errors.submit && <p role="alert" className="ff-error">{errors.submit}</p>}
        <div className="ff-toolbar ff-form-actions"><button className="ff-button ff-button-primary" disabled={busy}><FiPlus />{busy ? "Submitting…" : "Submit feedback"}</button><button className="ff-button" type="button" onClick={() => form.companyId ? navigate(`/company/${form.companyId}/features`) : navigate("/features")}>Cancel</button></div>
      </form>
      <aside className="ff-form-section ff-preview" aria-label="Feature preview">
        <span className="ff-kicker">Live preview</span>
        <div className="ff-company-identity"><Avatar name={selected?.name} src={selected?.logo} /><span>{selected?.name || "Company"}</span></div>
        <h2>{form.title || "Feature title"}</h2>
        <p>{form.description || "Your description will appear here."}</p>
        <div className="ff-release-meta"><Status value="PENDING" /><span className="ff-badge">{form.category}</span></div>
      </aside>
    </div>}
  </main>;
}
