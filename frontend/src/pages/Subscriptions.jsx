import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaBell, FaBellSlash, FaSpinner, FaArrowRight } from "react-icons/fa";
import { featuresAPI } from "../services/api";
import "../styles/userPages.css";

const Subscriptions = () => {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await featuresAPI.getSubscribed();
    if (Array.isArray(data)) setFeatures(data);
    setLoading(false);
  };

  const handleUnsubscribe = async (id) => {
    const data = await featuresAPI.unsubscribe(id);
    if (data && data.success) setFeatures((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="user-page">
      <div className="user-page-container">
        <div className="user-page-header">
          <h1>My Subscriptions</h1>
          <p>Features you're following for updates</p>
        </div>

        {loading ? (
          <div className="user-page-loading"><FaSpinner className="animate-spin" /></div>
        ) : features.length === 0 ? (
          <div className="user-page-empty">
            <FaBell className="user-page-empty-icon" />
            <h3>No subscriptions</h3>
            <p>Subscribe to features to get notified when they change status!</p>
            <Link to="/features" className="user-page-btn">Browse Features</Link>
          </div>
        ) : (
          <div className="user-page-list">
            {features.map((f) => (
              <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="user-page-card">
                <div className="user-page-card-body">
                  <div className="user-page-card-top">
                    <h3>{f.title}</h3>
                    <span className={`user-page-badge ${f.status?.toLowerCase().replace(" ", "-")}`} style={{
                      background: f.status === "COMPLETED" || f.status === "RELEASED" ? "#22c55e20" : "#6366f120",
                      color: f.status === "COMPLETED" || f.status === "RELEASED" ? "#22c55e" : "#6366f1",
                    }}>
                      {f.status}
                    </span>
                  </div>
                  <p className="user-page-card-desc">{f.description}</p>
                  <div className="user-page-card-meta">
                    <span>{f.votes || 0} votes</span>
                    {f.progress > 0 && <span>{f.progress}% complete</span>}
                  </div>
                </div>
                <div className="user-page-card-actions">
                  <button onClick={() => handleUnsubscribe(f.id)} className="user-page-icon-btn danger" title="Unsubscribe"><FaBellSlash /></button>
                  <Link to="/features" className="user-page-icon-btn" title="View feature"><FaArrowRight /></Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Subscriptions;
