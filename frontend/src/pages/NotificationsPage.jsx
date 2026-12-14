import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { FaBell, FaCheckDouble, FaSpinner, FaCheck } from "react-icons/fa";
import { notificationsAPI } from "../services/api";
import "../styles/userPages.css";

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async (background = false) => {
    if (!background) setLoading(true);
    setError("");
    try {
      const data = await notificationsAPI.getAll();
      if (Array.isArray(data)) setNotifications(data);
      else setError(data.error || "Could not load notifications.");
    } catch {
      setError("Could not load notifications.");
    } finally {
      if (!background) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const refresh = () => loadData(true);
    window.addEventListener("featureflow:notifications-changed", refresh);
    return () => window.removeEventListener("featureflow:notifications-changed", refresh);
  }, [loadData]);

  const markRead = async (id) => {
    setError("");
    try {
      const result = id == null ? await notificationsAPI.markAllAsRead() : await notificationsAPI.markAsRead(id);
      if (!result.success) {
        setError(result.error || "Could not update notifications.");
        return;
      }
      setNotifications(previous => previous.map(n => id == null || n.id === id ? { ...n, read: true } : n));
      window.dispatchEvent(new Event("featureflow:notifications-changed"));
    } catch {
      setError("Could not update notifications.");
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="user-page">
      <div className="user-page-container">
        <div className="user-page-header">
          <div>
            <h1>Notifications</h1>
            <p>Stay updated on your features</p>
          </div>
          {unreadCount > 0 && (
            <button onClick={() => markRead(null)} className="user-page-btn-secondary">
              <FaCheckDouble /> Mark all read ({unreadCount})
            </button>
          )}
        </div>

        {error && <p role="alert" className="mb-4 text-danger">{error} <button onClick={() => loadData()} className="underline">Refresh</button></p>}

        {loading ? (
          <div className="user-page-loading"><FaSpinner className="animate-spin" /></div>
        ) : notifications.length === 0 && !error ? (
          <div className="user-page-empty">
            <FaBell className="user-page-empty-icon" />
            <h3>No notifications</h3>
            <p>You'll see updates here when features you follow change status.</p>
          </div>
        ) : (
          <div className="user-page-list">
            {notifications.map((n) => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`user-page-card ${!n.read ? "unread" : ""}`}
              >
                <div className="user-page-card-body">
                  <div className="user-page-card-top">
                    <h3 style={!n.read ? { color: "#a5b4fc" } : {}}>{n.title}</h3>
                    {!n.read && <span className="user-page-unread-dot" />}
                  </div>
                  <p className="user-page-card-desc">{n.message}</p>
                  <span className="user-page-card-date">{n.createdAt ? new Date(n.createdAt).toLocaleDateString() : ""}</span>
                </div>
                {n.read ? <FaCheck className="user-page-read-icon" /> : <button className="user-page-read-btn" onClick={() => markRead(n.id)}>Mark read</button>}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
