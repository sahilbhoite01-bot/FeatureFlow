import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiArrowUpRight, FiMessageSquare, FiSend, FiX } from "react-icons/fi";
import { chatbotAPI } from "../services/api";
import Dialog from "./Dialog";
import "../styles/supportChat.css";

const prompts = ["Submit feedback", "Find a roadmap", "Invite teammates", "Manage notifications"];

export default function SupportChat() {
  const { key: locationKey } = useLocation();
  const [openAt, setOpenAt] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const transcript = useRef(null);
  const sending = useRef(false);
  const open = openAt === locationKey;
  const onClose = () => setOpenAt(null);

  useEffect(() => {
    if (open && transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [open, messages, pending]);

  async function send(question) {
    const message = question.trim();
    if (!message || sending.current) return;
    sending.current = true;
    setPending(true);
    setDraft("");
    setError("");
    setMessages(previous => [...previous, { role: "You", text: message }]);
    try {
      const history = messages.slice(-6).map(turn => ({
        role: turn.role === "You" ? "USER" : "ASSISTANT",
        text: turn.text.slice(0, 2000),
      }));
      const answer = await chatbotAPI.chat(message, history);
      setMessages(previous => [...previous, {
        role: answer.source === "openai" ? "FeatureFlow AI" : "FeatureFlow guide", text: answer.reply, link: answer.link,
      }]);
    } catch {
      setMessages(previous => previous.slice(0, -1));
      setDraft(value => value || message);
      setError("Your message could not be sent. Try again.");
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  return <>
    <button className="ff-button ff-button-primary ff-support-launcher" type="button" onClick={() => setOpenAt(locationKey)}
      aria-label="Open help chat" aria-haspopup="dialog" aria-expanded={open} title="Help chat">
      <FiMessageSquare aria-hidden="true" />
    </button>
    {open && <Dialog label="FeatureFlow help" onClose={onClose} variant="ff-support-chat">
      <header className="ff-dialog-heading">
        <h2>FeatureFlow help</h2>
        <button className="ff-icon" type="button" onClick={onClose} aria-label="Close help chat"><FiX aria-hidden="true" /></button>
      </header>
      <div className="ff-support-transcript" ref={transcript} role="log" aria-label="Chat messages" tabIndex={0}>
        <p className="ff-support-message">Ask about using FeatureFlow. Keep passwords and personal details out of the chat.</p>
        {messages.map(({ role, text, link }, index) => (
          <div className="ff-support-message" data-user={role === "You"} key={index}>
            <span className="ff-support-speaker">{role}</span>
            <p>{text}</p>
            {link && <Link to={link.path} onClick={onClose}>{link.label} <FiArrowUpRight aria-hidden="true" /></Link>}
          </div>
        ))}
        {pending && <p className="ff-support-status">Looking up an answer…</p>}
      </div>
      {messages.length === 0 && <div className="ff-support-prompts" aria-label="Suggested questions">
        {prompts.map(prompt => <button key={prompt} className="ff-button" type="button" onClick={() => send(prompt)}>{prompt}</button>)}
      </div>}
      {error && <p role="alert" className="ff-support-error">{error}</p>}
      <form className="ff-support-form" onSubmit={event => { event.preventDefault(); send(draft); }}>
        <input className="ff-field" aria-label="Your question" placeholder="Type a question" value={draft}
          maxLength={400} onChange={event => setDraft(event.target.value)} autoFocus />
        <button className="ff-button ff-button-primary" aria-label="Send question" disabled={pending || !draft.trim()}>
          <FiSend aria-hidden="true" />
        </button>
      </form>
    </Dialog>}
  </>;
}
