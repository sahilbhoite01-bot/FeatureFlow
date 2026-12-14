import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

export function AuthForm({ title, description, children }) {
  return <main className="ff-auth-page"><section className="ff-auth-panel">
    <header><h1>{title}</h1>{description && <p>{description}</p>}</header>
    {children}
  </section></main>;
}

export function PasswordField({ label = "Password", name = "password", autoComplete = "current-password", minLength, maxLength = 72 }) {
  const [visible, setVisible] = useState(false);
  const toggleLabel = name === "confirm" ? "confirmation" : label.toLowerCase();
  return <div>
    <label className="ff-label" htmlFor={`credential-${name}`}>{label}</label>
    <div className="ff-password">
      <input className="ff-field" id={`credential-${name}`} name={name} type={visible ? "text" : "password"} autoComplete={autoComplete} minLength={minLength} maxLength={maxLength} required />
      <button className="ff-icon" type="button" aria-label={visible ? `Hide ${toggleLabel}` : `Show ${toggleLabel}`} onClick={() => setVisible(!visible)}>{visible ? <FiEyeOff /> : <FiEye />}</button>
    </div>
  </div>;
}
