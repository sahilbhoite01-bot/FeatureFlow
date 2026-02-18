import React from "react";
import {
  FaTwitter,
  FaLinkedin,
  FaGithub,
  FaEnvelope,
  FaPhone
} from "react-icons/fa";
import "../styles/footer.css";

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">

        <div>
          <h3 className="text-2xl font-extrabold text-white mb-4">
            ProductFeedback
          </h3>
          <p className="text-sm text-slate-400">
            Empowering product teams through community feedback.
          </p>

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex items-center gap-3 hover:text-white transition">
              <FaPhone className="text-indigo-400" /> +91 9209398131
            </div>
            <div className="flex items-center gap-3 hover:text-white transition">
              <FaEnvelope className="text-indigo-400" /> sahilbhoite01@gmail.com
            </div>
          </div>
        </div>

        <div>
          <h4 className="footer-title">Product</h4>
          <ul className="footer-links">
            <li><a href="/features">Feature Board</a></li>
            <li><a href="/roadmap">Roadmap</a></li>
            <li><a href="/submit">Submit Idea</a></li>
          </ul>
        </div>

        <div>
          <h4 className="footer-title">Resources</h4>
          <ul className="footer-links">
            <li><a href="/docs">Docs</a></li>
            <li><a href="/api">API</a></li>
            <li><a href="/blog">Blog</a></li>
          </ul>
        </div>

        <div>
          <h4 className="footer-title">Connect</h4>
          <div className="flex gap-4 mt-4">
            {[FaTwitter, FaLinkedin, FaGithub].map((Icon, i) => (
              <a key={i} href="/" className="social-icon">
                <Icon />
              </a>
            ))}
          </div>
        </div>

      </div>

      <div className="text-center text-sm text-slate-500 py-6 border-t border-slate-800">
        © {new Date().getFullYear()} ProductFeedback — Designed by Sahil Bhoite
      </div>
    </footer>
  );
};

export default Footer;
