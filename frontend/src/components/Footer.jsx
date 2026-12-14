import { Link } from "react-router-dom";
import BrandMark from "./BrandMark";

export default function Footer() {
  return <footer className="ff-footer"><div>
    <BrandMark />
    <nav aria-label="Footer"><Link to="/companies">Companies</Link><Link to="/workspaces">Workspaces</Link><Link to="/contact">Contact</Link></nav>
  </div></footer>;
}
