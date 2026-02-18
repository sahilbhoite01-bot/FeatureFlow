import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-9xl font-extrabold text-indigo-200">404</h1>
      <h2 className="text-4xl font-bold text-slate-900 mt-4">Page Not Found</h2>
      <p className="text-slate-600 mt-4 mb-8 text-lg">
        Oops! The page you are looking for does not exist.
      </p>
      <Link 
        to="/" 
        className="px-8 py-3 bg-indigo-600 text-white rounded-full font-bold hover:bg-indigo-700 transition-colors shadow-lg"
      >
        Go Back Home
      </Link>
    </div>
  );
};

export default NotFound;
