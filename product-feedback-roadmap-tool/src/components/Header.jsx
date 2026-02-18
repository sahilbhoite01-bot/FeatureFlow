import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaBars, FaTimes, FaLightbulb, FaMap, FaPaperPlane } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import "../styles/header.css";

const Header = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (location.pathname === "/user-login" || location.pathname === "/admin-login") {
    return null;
  }

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { name: "Feature Board", path: "/features", icon: <FaLightbulb /> },
    { name: "Roadmap", path: "/roadmap", icon: <FaMap /> },
    { name: "Submit Idea", path: "/submit", icon: <FaPaperPlane /> },
  ];

  if (isAdmin) {
    navItems.push({ name: "Dashboard", path: "/admin", icon: <FaLightbulb /> });
  }

  const firstName =
    user && user.name
      ? user.name.split(" ")[0]
      : user && user.email
      ? user.email.split("@")[0]
      : null;

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled ? "bg-indigo-900/80 backdrop-blur-xl shadow-2xl" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-white text-indigo-600 flex items-center justify-center font-extrabold shadow-md transition-transform duration-300 group-hover:rotate-12">
            P
          </div>
          <span className="text-white text-xl font-bold">ProductFeedback</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`nav-link ${isActive(item.path) ? "active" : ""}`}
            >
              {item.icon}
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {user || isAdmin ? (
            <>
              <span className="text-indigo-200 text-sm">
                Hi, {firstName || "User"}
              </span>
              <button onClick={logout} className="text-indigo-200 hover:text-white">
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/user-login"
              className="text-indigo-200 hover:text-white transition font-medium"
            >
              Login
            </Link>
          )}

          <Link to="/contact" className="btn-contact">
            Contact Us
          </Link>
        </div>

        <button
          className="md:hidden text-white text-2xl"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-indigo-900/95 backdrop-blur-xl"
          >
            <nav className="flex flex-col px-6 py-6 gap-4">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="mobile-link"
                >
                  {item.icon}
                  {item.name}
                </Link>
              ))}

              {!user && !isAdmin && (
                <Link
                  to="/user-login"
                  className="mobile-link font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
