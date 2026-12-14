import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { publicUserAPI } from '../services/api';
import { FaArrowLeft, FaVoteYea, FaLightbulb, FaCrown, FaMedal } from 'react-icons/fa';

const PublicUserProfile = () => {
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const data = await publicUserAPI.getProfile(userId);
      if (!data.error) setProfile(data);
      setLoading(false);
    };
    load();
  }, [userId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas pt-9 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-canvas pt-9 text-center text-secondary">
        User not found.
      </div>
    );
  }

  const getMedal = (idx) => {
    if (idx === 0) return <FaCrown className="text-warning" />;
    if (idx === 1) return <FaMedal className="text-ink" />;
    if (idx === 2) return <FaMedal className="text-warning" />;
    return null;
  };

  return (
    <div className="min-h-screen bg-canvas pt-9 px-4">
      <div className="max-w-4xl mx-auto">
        <Link to="/leaderboard" className="inline-flex items-center gap-2 text-accent hover:text-accent mb-6">
          <FaArrowLeft /> Back to Leaderboard
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-elevated border border-line rounded-lg p-8"
        >
          <div className="flex items-center gap-6 mb-8">
            <div className="w-20 h-20 rounded-full bg-mint flex items-center justify-center text-3xl font-bold text-ink">
              {profile.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-ink">{profile.name || 'Anonymous'}</h1>
              <p className="text-secondary">{profile.email}</p>
              <span className="inline-block mt-1 px-3 py-1 bg-accent-tint text-accent text-xs rounded-full">
                {profile.role}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-elevated rounded-xl p-4 text-center">
              <FaLightbulb className="text-accent text-2xl mx-auto mb-2" />
              <p className="text-2xl font-bold text-ink">{profile.totalFeatures}</p>
              <p className="text-secondary text-sm">Submissions</p>
            </div>
            <div className="bg-elevated rounded-xl p-4 text-center">
              <FaVoteYea className="text-accent text-2xl mx-auto mb-2" />
              <p className="text-2xl font-bold text-ink">{profile.totalVotes}</p>
              <p className="text-secondary text-sm">Total Votes</p>
            </div>
          </div>

          <h2 className="text-xl font-bold text-ink mb-4">Recent Submissions</h2>
          {profile.features?.length === 0 ? (
            <p className="text-secondary">No submissions yet.</p>
          ) : (
            <div className="space-y-3">
              {profile.features?.slice(0, 10).map((f, idx) => (
                <Link
                  key={f.id}
                  to={`/features?feature=${f.id}`}
                  className="flex items-center gap-4 p-4 bg-elevated rounded-xl hover:bg-elevated transition group"
                >
                  <span className="text-muted w-6 text-center">{getMedal(idx) || `#${idx + 1}`}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-ink font-medium truncate group-hover:text-accent transition">{f.title}</p>
                    <p className="text-secondary text-xs">{f.category} &middot; {f.status}</p>
                  </div>
                  <div className="flex items-center gap-1 text-secondary text-sm">
                    <FaVoteYea className="text-accent" /> {f.votes}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default PublicUserProfile;
