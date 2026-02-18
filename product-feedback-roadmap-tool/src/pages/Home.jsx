import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaShieldAlt, FaRocket, FaVoteYea } from "react-icons/fa";
import "../styles/home.css";
import heroImage from "../assets/images/retro-futuristic.webp";

// ================= FEATURE CARD =================
const FeatureCard = ({ icon, title, description }) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    className="bg-white rounded-2xl shadow-lg border border-slate-100 hover:shadow-2xl transition-all duration-300 w-full"
  >
    <div className="p-6 sm:p-7 text-center">
      <div className="text-indigo-600 text-4xl mb-4">{icon}</div>
      <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">
        {title}
      </h3>
      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
        {description}
      </p>
    </div>
  </motion.div>
);

// ================= HOME PAGE =================
const Home = () => {
  const [backendStatus, setBackendStatus] = useState("Checking backend...");

  // ✅ SAFE BACKEND CHECK (NO /health API)
  useEffect(() => {
    fetch("http://localhost:8080/api/auth/register", {
      method: "OPTIONS",
    })
      .then(() => {
        setBackendStatus("Backend connected ✅");
      })
      .catch(() => {
        setBackendStatus("Backend not connected ❌");
      });
  }, []);

  return (
    <main className="w-full overflow-x-hidden bg-slate-50">
      {/* ================= HERO SECTION ================= */}
      <section
        className="relative min-h-screen flex items-center justify-center text-white px-4 sm:px-6 md:px-8 pt-[72px]"
        style={{
          backgroundImage: `url(${heroImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/60 z-0"></div>

        <div className="max-w-7xl mx-auto text-center relative z-10">
          {/* ✅ BACKEND STATUS (UI UNCHANGED) */}
          <div className="mb-4 text-sm sm:text-base font-medium text-green-300">
            Backend Status: {backendStatus}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="inline-block px-4 py-1.5 mb-6 rounded-full bg-indigo-800/50 border border-indigo-500/30 backdrop-blur-sm text-indigo-200 text-xs sm:text-sm font-medium"
          >
            🚀 Version 2.0 is live!
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-3xl sm:text-4xl md:text-6xl font-extrabold mb-6 leading-tight"
          >
            Shape the Future of <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-purple-200">
              Our Product
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg md:text-xl text-indigo-100 mb-10 max-w-3xl mx-auto"
          >
            Suggest features, vote on ideas, and track our roadmap in real time.
          </motion.p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a href="/features" className="btn-primary justify-center">
              <FaVoteYea /> View Feature Board
            </a>

            <a href="/submit" className="btn-secondary justify-center">
              <FaRocket /> Submit Idea
            </a>
          </div>
        </div>
      </section>

      {/* ================= FEATURES SECTION ================= */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 md:px-8">
        <div className="max-w-7xl mx-auto text-center mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Why Use This Platform?
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Community-driven decisions with full transparency.
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
          <FeatureCard
            icon={<FaVoteYea />}
            title="Community Voting"
            description="Every vote directly impacts the roadmap."
          />
          <FeatureCard
            icon={<FaRocket />}
            title="Clear Roadmap"
            description="Track features from idea to launch."
          />
          <FeatureCard
            icon={<FaShieldAlt />}
            title="Secure Platform"
            description="Built with modern security practices."
          />
        </div>
      </section>
    </main>
  );
};

export default Home;
