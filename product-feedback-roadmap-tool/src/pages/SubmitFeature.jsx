import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const SubmitFeature = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState({
    title: '',
    category: 'Feature',
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
      if (!loading && !user) {
          showToast('You must be logged in to submit a feature', 'error');
          navigate('/login');
      }
  }, [user, loading, navigate, showToast]);

  const validateForm = () => {
    if (!formData.title.trim()) return 'Title is required';
    if (formData.title.length < 5) return 'Title must be at least 5 characters';
    if (!formData.description.trim()) return 'Description is required';
    if (formData.description.length < 10) return 'Description must be at least 10 characters';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
        showToast(validationError, 'error');
        setError(validationError);
        return;
    }

    setIsSubmitting(true);
    setError('');
    
    try {
      const response = await fetch('http://localhost:8080/api/features', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        showToast('Feature submitted successfully!', 'success');
        setTimeout(() => navigate('/features'), 1500);
      } else {
        const err = await response.json();
        const errorMessage = err.error || 'Failed to submit feature';
        setError(errorMessage);
        showToast(errorMessage, 'error');
      }
    } catch (err) {
      console.error(err);
      setError('Network error submitting feature');
      showToast('Network error submitting feature', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !user) return null;

  return (
    <div className="min-h-screen bg-slate-50 py-12 flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 md:p-12 rounded-2xl shadow-xl w-full max-w-lg border border-slate-100"
      >
        <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Create New Feature Request</h1>
        <p className="text-slate-500 mb-8">Let us know what you'd like to see next!</p>

        {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 text-sm font-medium border border-red-100 flex items-center gap-2">
                <span>⚠️</span> {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <div className="flex justify-between">
                <label className="block text-sm font-bold text-slate-700 mb-2">Feature Title</label>
                <span className={`text-xs ${formData.title.length < 5 ? 'text-slate-400' : 'text-green-500'}`}>{formData.title.length}/5+</span>
            </div>
            <input 
              type="text" 
              required
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
              placeholder="e.g., Add Dark Mode"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
            <p className="text-xs text-slate-400 mt-2">Keep it short and descriptive.</p>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Category</label>
            <div className="relative">
                <select 
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all bg-white appearance-none"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
                >
                <option>Feature</option>
                <option>UI/UX</option>
                <option>Bug</option>
                <option>Enhancement</option>
                <option>Performance</option>
                <option>Security</option>
                <option>Integration</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between">
                <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                <span className={`text-xs ${formData.description.length < 10 ? 'text-slate-400' : 'text-green-500'}`}>{formData.description.length}/10+</span>
            </div>
            <textarea 
              required
              rows="4"
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all resize-none"
              placeholder="Explain why this feature would be useful..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            ></textarea>
             <p className="text-xs text-slate-400 mt-2">Provide enough details for us to understand the value.</p>
          </div>

          <div className="flex gap-4 pt-4">
            <button 
              type="button" 
              onClick={() => navigate(-1)}
              className="flex-1 px-6 py-3 rounded-lg font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 rounded-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : 'Add Feature'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default SubmitFeature;
