import { Link } from "react-router-dom";
import { FiArrowUpRight, FiBriefcase, FiShield, FiUser } from "react-icons/fi";
import { PageHeading } from "../components/Interface";

const choices = [
  { title: "Personal account", description: "Vote, submit feedback, and access your workspaces.", to: "/user-login", icon: FiUser },
  { title: "Company account", description: "Sign in with your existing company credentials.", to: "/company/login", icon: FiBriefcase },
  { title: "Platform administrator", description: "Use an existing platform operator account.", to: "/admin-login", icon: FiShield },
  { title: "Super administrator", description: "Manage platform-wide administrative operations.", to: "/super-admin/login", icon: FiShield },
];

export default function LoginSelector() {
  return <main className="ff-page ff-page-narrow">
    <PageHeading title="Choose how to sign in" />
    <ul className="ff-login-choices">{choices.map(({ title, description, to, icon: Icon }) => <li key={to}><Link to={to}>
      <span className="ff-avatar"><Icon aria-hidden="true" /></span><span><strong>{title}</strong><small>{description}</small></span><FiArrowUpRight aria-hidden="true" />
    </Link></li>)}</ul>
  </main>;
}
