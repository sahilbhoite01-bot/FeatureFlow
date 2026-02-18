import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaCircle, FaArrowUp } from 'react-icons/fa';

const Roadmap = () => {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:8080/api/features')
      .then(res => res.json())
      .then(data => {
        setFeatures(data);
        setLoading(false);
      })
      .catch(err => setLoading(false));
  }, []);

  const getFeaturesByStatus = (status) => {
      return features
        .filter(f => f.status === status)
        .sort((a, b) => b.upvotes - a.upvotes);
  };

  const statuses = [
    { id: 'Planned', label: 'Planned', color: 'border-purple-200 bg-white', badge: 'bg-purple-100 text-purple-700', dot: 'text-purple-500', bar: 'bg-purple-500' },
    { id: 'In Progress', label: 'In Progress', color: 'border-blue-200 bg-white', badge: 'bg-blue-100 text-blue-700', dot: 'text-blue-500', bar: 'bg-blue-500' },
    { id: 'Released', label: 'Released', color: 'border-green-200 bg-white', badge: 'bg-green-100 text-green-700', dot: 'text-green-500', bar: 'bg-green-500' }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 } 
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="container mx-auto px-6">
        <div className="mb-12 text-center md:text-left">
           <motion.h1 
             initial={{ opacity: 0, y: -20 }}
             animate={{ opacity: 1, y: 0 }}
             className="text-4xl font-extrabold text-slate-900 mb-2"
           >
             Product Roadmap
           </motion.h1>
           <motion.p 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             transition={{ delay: 0.2 }}
             className="text-slate-500 text-lg"
           >
             See what we're working on and what's coming next.
           </motion.p>
        </div>

        {loading ? (
             <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {statuses.map((status, colIndex) => (
                <motion.div 
                    key={status.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: colIndex * 0.1 }}
                >
                <div className="flex items-center gap-3 mb-6">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <FaCircle className={`w-3 h-3 ${status.dot}`} />
                        {status.label}
                    </h3>
                    <span className="bg-slate-200 text-slate-600 px-2.5 py-0.5 rounded-full text-xs font-bold">
                    {getFeaturesByStatus(status.id).length}
                    </span>
                </div>
                
                <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="space-y-4"
                >
                    {getFeaturesByStatus(status.id).map(feature => (
                    <motion.div 
                        key={feature.id} 
                        variants={itemVariants}
                        className={`p-6 rounded-xl border ${status.color} shadow-sm hover:shadow-md transition-all hover:-translate-y-1 relative overflow-hidden`}
                    >
                        <div className={`absolute top-0 left-0 w-1 h-full ${status.bar}`}></div>
                        <div className="pl-2">
                            <h4 className="font-bold text-slate-800 leading-tight mb-2 hover:text-indigo-600 transition-colors">{feature.title}</h4>
                            <p className="text-slate-500 text-sm mb-4 line-clamp-3">{feature.description}</p>
                            
                            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-100 px-2 py-1 rounded">{feature.category}</span>
                                <div className="flex items-center gap-1.5 text-slate-500 text-sm font-semibold">
                                    <FaArrowUp className="w-3 h-3" /> {feature.upvotes}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                    ))}
                    {getFeaturesByStatus(status.id).length === 0 && (
                        <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm">
                            No features {status.label.toLowerCase()} yet.
                        </div>
                    )}
                </motion.div>
                </motion.div>
            ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default Roadmap;
