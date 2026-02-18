import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { FaShieldAlt, FaLock, FaSpinner, FaArrowRight } from "react-icons/fa";

const AdminLogin = () => {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Passing dummy email as backend might expect it or just ignore. 
    // AuthContext loginAdmin implementation usually handles the API call.
    const result = await loginAdmin("admin@productfeedback.com", password);
    
    if (result.success) {
      showToast("Welcome Admin", "success");
      navigate("/admin");
    } else {
      showToast(result.error, "error");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-indigo-900 rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-pulse"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-900 rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-pulse animation-delay-4000"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full space-y-8 bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700 relative z-10"
      >
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400 text-xl font-bold mb-4 border border-indigo-500/30">
             <FaShieldAlt />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Admin Portal
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Restricted access for platform administrators
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <FaLock />
                </div>
                <input
                name="password"
                type="password"
                required
                className="block w-full pl-10 pr-3 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent sm:text-sm transition-colors"
                placeholder="Admin Access Key"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all shadow-lg hover:shadow-indigo-500/20 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                  <FaSpinner className="animate-spin h-5 w-5" />
              ) : (
                  <span className="flex items-center gap-2">
                      Authenticate <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </span>
              )}
            </button>
          </div>
        </form>
        
        <div className="mt-6 text-center">
            <Link to="/user-login" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
                Return to User Login
            </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
