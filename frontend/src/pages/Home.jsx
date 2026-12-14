import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiActivity, FiArrowDown, FiArrowRight, FiArrowUp, FiCompass, FiInbox, FiMessageSquare, FiRadio } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { Status } from "../components/Interface";

const steps = [
  { title: "Collect customer feedback", label: "Feedback", icon: FiInbox, text: "Give customers one place to suggest improvements and explain what they need." },
  { title: "Understand feature demand", label: "Demand", icon: FiArrowUp, text: "Use votes and discussion to see which requests matter most to the people using your product." },
  { title: "Prioritize the roadmap", label: "Roadmap", icon: FiCompass, text: "Move the ideas you can commit to into a plan customers can follow." },
  { title: "Track implementation", label: "Progress", icon: FiActivity, text: "Update each item as it moves through development and testing." },
  { title: "Publish releases", label: "Releases", icon: FiRadio, text: "Tell customers what shipped and give followers a reason to come back." },
];

const requests = [
  { id: "FF-018", title: "Saved views for the feedback inbox", category: "Workflow", description: "Save a set of filters so the team can return to the same queue.", votes: 24 },
  { id: "FF-012", title: "Weekly digest for followed requests", category: "Notifications", description: "Get a summary when followed requests move forward.", votes: 18 },
  { id: "FF-009", title: "Keyboard shortcuts for triage", category: "Navigation", description: "Move through requests and triage them from the keyboard.", votes: 12 },
];

function ProductDemo() {
  const [step, setStep] = useState(0);
  const [voted, setVoted] = useState([]);
  const [advance, setAdvance] = useState(false);
  const [selected, setSelected] = useState(requests[0]);
  const toggleVote = id => setVoted(previous => previous.includes(id) ? previous.filter(item => item !== id) : [...previous, id]);

  return <section className="ff-demo" aria-label="Interactive FeatureFlow demonstration">
    <header className="ff-demo-top"><span><FiCompass aria-hidden="true" /> Fieldwork product team</span><span className="ff-demo-data"><span />Demo data</span></header>
    <div className="ff-demo-body">
      <div className="ff-demo-nav" aria-label="Demo views">
        {steps.map(({ label, icon: Icon }, index) => <button key={label} type="button" aria-pressed={step === index} onClick={() => setStep(index)}><Icon aria-hidden="true" />{label}</button>)}
      </div>
      <div className="ff-demo-main">
        <div className="ff-demo-heading"><div><span className="ff-kicker">Product workspace</span><h2>{["Feedback inbox", "Feature demand", "Product roadmap", "Implementation", "Release notes"][step]}</h2></div><span className="ff-mono ff-muted">{step === 4 ? "1 release" : "3 requests"}</span></div>
        {step <= 1 && <div className="ff-demo-rows">{requests.map(request => <div key={request.id} className="ff-demo-row">
          <button type="button" className="ff-demo-title" aria-pressed={selected.id === request.id} onClick={() => setSelected(request)}><span className="ff-mono">{request.id}</span><strong>{request.title}</strong></button>
          <span className="ff-badge">{request.category}</span>
          <button type="button" className="ff-button ff-demo-vote" aria-label={`Vote for ${request.title}, ${request.votes + Number(voted.includes(request.id))} votes`} aria-pressed={voted.includes(request.id)} onClick={() => toggleVote(request.id)}><FiArrowUp />{request.votes + Number(voted.includes(request.id))}</button>
        </div>)}</div>}
        {(step === 2 || step === 3) && <div className="ff-demo-stage"><Status value={advance ? "TESTING" : step === 2 ? "PLANNED" : "IN_PROGRESS"} /><strong>{requests[0].title}</strong><p>{requests[0].description}</p><button className="ff-button" type="button" onClick={() => setAdvance(!advance)}>{advance ? "Reset demo status" : "Move to testing"} <FiArrowRight /></button></div>}
        {step === 4 && <div className="ff-demo-stage"><Status value="RELEASED" /><strong>{requests[2].title}</strong><p>You can now move through feedback and open a request directly from the keyboard.</p></div>}
      </div>
      <aside className="ff-demo-detail"><FiMessageSquare aria-hidden="true" /><span className="ff-kicker">{selected.id}</span><strong>{selected.title}</strong><p>{selected.description}</p><Status value="PLANNED" /></aside>
    </div>
  </section>;
}

export default function Home() {
  const { user, isCompanyAccount } = useAuth();
  const createPath = user ? (isCompanyAccount ? "/company/dashboard" : "/workspaces#create-workspace") : "/register?intent=workspace";
  return <>
    <section className="ff-hero">
      <div className="ff-home-width">
        <p className="ff-kicker"><FiMessageSquare aria-hidden="true" /> Feedback · Roadmaps · Releases</p>
        <h1>Better products begin<br className="ff-hero-break" /> with <em>listening.</em></h1>
        <p className="ff-hero-description">Collect feedback, prioritize what matters, and keep your customers informed from idea to release.</p>
        <div className="ff-hero-actions"><Link className="ff-button ff-button-primary" to={createPath}>Create workspace <FiArrowRight /></Link><Link className="ff-button" to="/companies">Explore feedback boards <FiArrowRight /></Link></div>
        <ProductDemo />
        <a className="ff-hero-scroll" href="#workflow"><FiArrowDown aria-hidden="true" /> How FeatureFlow works</a>
      </div>
    </section>
    <section className="ff-home-width ff-workflow" id="workflow">
      <div className="ff-workflow-heading"><span className="ff-kicker">The workflow</span><h2>From the first request<br /> to the release.</h2></div>
      <ol>{steps.map(({ title, icon: Icon, text }) => <motion.li key={title} initial={{ y: 8 }} whileInView={{ y: 0 }} viewport={{ once: true, amount: .3 }} transition={{ duration: .24 }}>
        <span className="ff-workflow-icon"><Icon aria-hidden="true" /></span><div><h3>{title}</h3><p>{text}</p></div>
      </motion.li>)}</ol>
    </section>
    <section className="ff-home-width ff-home-end"><h2>Give feedback somewhere to go.</h2><Link className="ff-button ff-button-primary" to={createPath}>Create workspace <FiArrowRight /></Link></section>
  </>;
}
