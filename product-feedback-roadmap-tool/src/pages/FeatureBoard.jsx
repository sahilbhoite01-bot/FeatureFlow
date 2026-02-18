import React, { useState, useEffect } from "react";
import FeatureCard from "../components/FeatureCard";
import { FaSearch, FaFilter } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import "../styles/featureBoard.css";

// Realistic mixed features (AI + productivity + analytics + tools)
const mockFeatures = [
  { id: 1, title: "Smart Chatbot", description: "AI chatbot for customer support.", category: "AI", votes: 45, status: "Planned" },
  { id: 2, title: "Dark Mode", description: "Reduce eye strain with dark UI.", category: "UI/UX", votes: 30, status: "In Progress" },
  { id: 3, title: "Real-Time Analytics", description: "Track user behavior instantly.", category: "Analytics", votes: 25, status: "Testing" },
  { id: 4, title: "Export Reports", description: "Export usage reports as PDF/CSV.", category: "Productivity", votes: 15, status: "Planned" },
  { id: 5, title: "Voice Commands", description: "Control the app using voice.", category: "AI", votes: 22, status: "In Progress" },
  { id: 6, title: "Multi-Language Support", description: "Switch app language easily.", category: "Internationalization", votes: 18, status: "Planned" },
  { id: 7, title: "Custom Dashboards", description: "Create personalized dashboards.", category: "Analytics", votes: 20, status: "Released" },
  { id: 8, title: "AI Suggestions", description: "Receive smart suggestions based on activity.", category: "AI", votes: 35, status: "Testing" },
  { id: 9, title: "Task Automation", description: "Automate repetitive tasks.", category: "Productivity", votes: 28, status: "In Progress" },
  { id: 10, title: "Notification Center", description: "Real-time notifications for updates.", category: "Core", votes: 32, status: "Released" },
  // Add 40+ more features here (mix of AI, tools, chatbots, productivity, analytics)
];

const FeatureBoard = () => {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [votedIds, setVotedIds] = useState([]);

  const { user } = useAuth();
  const { showToast } = useToast();

  // Load mock data
  useEffect(() => {
    setFeatures(mockFeatures);
    setLoading(false);
  }, []);

  // Voting handler
  const handleVote = (id) => {
    if (!user) {
      showToast("Please login to vote", "error");
      return;
    }
    if (votedIds.includes(id)) {
      showToast("You have already voted for this feature", "error");
      return;
    }
    setFeatures(prev =>
      prev.map(f => f.id === id ? { ...f, votes: f.votes + 1 } : f)
    );
    setVotedIds([...votedIds, id]);
    showToast("Vote recorded successfully!");
  };

  // Filter & Search
  const filteredFeatures = features.filter(feature => {
    const matchesCategory = filterCategory === "All" || feature.category === filterCategory;
    const matchesSearch = feature.title.toLowerCase().includes(searchTerm.toLowerCase())
      || feature.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = ["All", ...new Set(features.map(f => f.category))];

  return (
    <div className="feature-board-container font-inter">
      {/* Header */}
      <div className="feature-board-header flex flex-col md:flex-row justify-between items-center mb-12 gap-4">
        <div>
          <h1>Feature Board</h1>
          <p>Vote for the features you want to see next!</p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search features..."
              className="search-input visible-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative">
            <FaFilter className="filter-icon" />
            <select
              className="filter-select visible-input"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      {loading ? (
        <div className="py-20">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="features-grid">
          {filteredFeatures.length > 0 ? (
            filteredFeatures.map(feature => (
              <FeatureCard
                key={feature.id}
                feature={feature}
                onVote={() => handleVote(feature.id)}
                hasVoted={votedIds.includes(feature.id)}
              />
            ))
          ) : (
            <div className="empty-state">No features found matching your criteria.</div>
          )}
        </div>
      )}
    </div>
  );
};

export default FeatureBoard;
