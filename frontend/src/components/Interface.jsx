import { useState } from "react";
import { FiSearch } from "react-icons/fi";

export const lifecycle = [
  { id: "PENDING", label: "Suggestion" },
  { id: "PLANNED", label: "Planned" },
  { id: "IN_PROGRESS", label: "In Progress" },
  { id: "TESTING", label: "Testing" },
  { id: "RELEASED", label: "Released" },
];

export function Status({ value }) {
  const normalized = String(value || "PENDING").toUpperCase().replaceAll(" ", "_");
  const status = lifecycle.find(item => item.id === normalized) ?? {
    id: normalized,
    label: normalized.toLowerCase().split("_").map((word, index) => index ? word : word[0]?.toUpperCase() + word.slice(1)).join(" "),
  };
  return <span className="ff-badge ff-status" data-status={status.id}>{status.label}</span>;
}

export function PageHeading({ title, description, children }) {
  return <header className="ff-page-heading"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{children}</header>;
}

export function SearchField({ label, value, onChange }) {
  return <div className="ff-search"><FiSearch aria-hidden="true" /><input className="ff-field" type="search" aria-label={label} placeholder={label} value={value} onChange={event => onChange(event.target.value)} /></div>;
}

export function getInitials(name) {
  return String(name || "?").trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
}

export function Avatar({ name, src }) {
  const [failed, setFailed] = useState(null);
  const initials = getInitials(name);
  return <span className="ff-avatar" aria-hidden="true">{src && failed !== src ? <img loading="lazy" src={src} alt="" onError={() => setFailed(src)} /> : initials}</span>;
}

export function Skeleton({ label = "Loading page" }) {
  return <div className="ff-skeleton" role="status" aria-label={label}>{Array.from({ length: 5 }, (_, index) => <span key={index} aria-hidden="true" />)}</div>;
}
