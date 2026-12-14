import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { PageHeading } from "../components/Interface";

export default function NotFound() {
  return <main className="ff-page ff-page-narrow">
    <p className="ff-kicker mb-3">404</p>
    <PageHeading title="Page not found" description="The address may have changed or the page may have been removed." />
    <Link className="ff-button ff-button-primary" to="/">Return to FeatureFlow <FiArrowRight /></Link>
  </main>;
}
