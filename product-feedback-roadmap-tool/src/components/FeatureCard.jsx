import React from 'react';
import { motion } from 'framer-motion';
import { FaArrowUp, FaCommentAlt } from 'react-icons/fa';

const FeatureCard = ({ feature, onVote, hasVoted }) => {
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -5, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex gap-6 h-full transition-all relative overflow-hidden group"
    >
      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      
      <div className="flex flex-col items-center">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.8 }}
          onClick={() => onVote(feature.id)}
          className={`flex flex-col items-center justify-center w-12 h-14 border rounded-lg transition-all cursor-pointer shadow-sm relative overflow-hidden ${
            hasVoted 
              ? 'bg-indigo-100 border-indigo-300 shadow-indigo-100' 
              : 'bg-slate-50 hover:bg-indigo-50 border-slate-200 hover:border-indigo-300'
          }`}
        >
          <motion.div
             initial={{ y: 0 }}
             whileHover={{ y: -2 }}
             className="flex flex-col items-center"
          >
            <FaArrowUp className={`w-3 h-3 mb-1 ${hasVoted ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-600'}`} />
            <span className={`font-bold text-sm ${hasVoted ? 'text-indigo-700' : 'text-slate-700 group-hover:text-indigo-700'}`}>{feature.upvotes}</span>
          </motion.div>
        </motion.button>
      </div>
      
      <div className="flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
           <h3 className="text-lg font-bold text-slate-800 leading-tight hover:text-indigo-600 transition-colors cursor-pointer">{feature.title}</h3>
           <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
            feature.status === 'Released' ? 'bg-green-100 text-green-700' :
            feature.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
            feature.status === 'Planned' ? 'bg-purple-100 text-purple-700' :
            'bg-slate-100 text-slate-600'
          }`}>
            {feature.status}
          </span>
        </div>
        
        <p className="text-slate-600 text-sm leading-relaxed mb-4 flex-grow">{feature.description}</p>
        
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 uppercase tracking-wide">
            {feature.category}
          </span>
          <div className="flex items-center text-slate-400 text-xs font-medium gap-1">
             <FaCommentAlt className="w-3 h-3" />
             <span>0 Comments</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default FeatureCard;
