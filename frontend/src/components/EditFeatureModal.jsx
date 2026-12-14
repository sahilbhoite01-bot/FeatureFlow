import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaTimes, FaSave } from 'react-icons/fa';

const CATEGORIES = ['Feature', 'UI/UX', 'Bug', 'Enhancement', 'Performance', 'Security', 'Integration'];
const PRIORITIES = [
  { value: 'P0', label: 'Critical', color: 'text-danger' },
  { value: 'P1', label: 'High', color: 'text-warning' },
  { value: 'P2', label: 'Normal', color: 'text-secondary' },
];

const EditFeatureModal = ({ feature, onClose, onSave }) => {
  const [form, setForm] = useState({
    title: feature.title || '',
    description: feature.description || '',
    category: feature.category || 'Feature',
    priority: feature.priority || 'P2',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-surface border border-line rounded-lg p-6 w-full max-w-lg relative"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-secondary hover:text-ink"><FaTimes /></button>
        <h2 className="text-xl font-bold text-ink mb-6">Edit Feature</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-surface border border-line text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            required
          />

          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-surface border border-line text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <div className="flex gap-2">
            {PRIORITIES.map(p => (
              <button
                key={p.value}
                type="button"
                onClick={() => setForm({ ...form, priority: p.value })}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition ${
                  form.priority === p.value
                    ? 'bg-mint text-ink'
                    : 'bg-surface text-secondary border border-line hover:border-accent'
                }`}
              >
                <span className={p.color}>{p.label}</span>
              </button>
            ))}
          </div>

          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-surface border border-line text-ink focus:outline-none focus:ring-2 focus:ring-accent min-h-[100px]"
            required
          />

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-mint text-ink rounded-xl hover:bg-mint transition font-medium flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <FaSave /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default EditFeatureModal;
