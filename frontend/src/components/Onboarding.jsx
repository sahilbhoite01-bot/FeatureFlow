import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowRight, FiBell, FiChevronUp, FiMessageSquare, FiPlus, FiX } from "react-icons/fi";
import Dialog from "./Dialog";

const steps = [
  { icon: FiPlus, title: "Submit feedback", description: "Share a feature request with the team that builds the product." },
  { icon: FiChevronUp, title: "Vote on requests", description: "Vote for improvements you want the product team to prioritize." },
  { icon: FiMessageSquare, title: "Join the discussion", description: "Explain how a request would help and learn what other users need." },
  { icon: FiBell, title: "Follow progress", description: "Follow a request to get notified when its status changes." },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem("onboarded") === "true");
  const navigate = useNavigate();
  if (dismissed) return null;

  function dismiss() {
    localStorage.setItem("onboarded", "true");
    setDismissed(true);
  }

  const { title, description, icon: Icon } = steps[step];
  const last = step === steps.length - 1;
  return <Dialog label="Getting started" onClose={dismiss}>
    <header className="ff-dialog-heading"><span className="ff-avatar"><Icon aria-hidden="true" /></span><button className="ff-icon" aria-label="Close introduction" onClick={dismiss}><FiX /></button></header>
    <div className="ff-section-heading"><h2>{title}</h2><span className="ff-mono ff-muted">{step + 1} / {steps.length}</span></div>
    <p className="ff-muted mb-4">{description}</p>
    <div className="ff-toolbar mb-0"><button className="ff-button" onClick={dismiss}>Skip</button><button className="ff-button ff-button-primary" onClick={() => {
      if (last) { dismiss(); navigate("/features"); } else setStep(step + 1);
    }}>{last ? "Open the feature board" : "Next"} <FiArrowRight /></button></div>
  </Dialog>;
}
