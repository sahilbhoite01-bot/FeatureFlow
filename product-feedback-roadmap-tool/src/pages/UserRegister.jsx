import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaSpinner,
  FaArrowRight,
  FaCheckCircle,
} from "react-icons/fa";

const UserRegister = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const { registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      showToast("Passwords do not match", "error");
      setLoading(false);
      return;
    }

    // ✅ FIX 1: correct function call (OBJECT)
    const result = await registerUser({
      name: formData.name,
      email: formData.email,
      password: formData.password,
    });

    if (result.success) {
      showToast("Registration successful! Please login.", "success");
      navigate("/user-login");
    } else {
      showToast(result.error, "error");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <motion.div className="max-w-md w-full space-y-8 bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700 relative z-10">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-white">
            Create Account
          </h2>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <FaUser />
              </div>
              <input
                type="text"
                required
                className="block w-full pl-10 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <FaEnvelope />
              </div>
              <input
                type="email"
                required
                autoComplete="username" // ✅ FIX 2
                className="block w-full pl-10 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white"
                placeholder="Email Address"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <FaLock />
              </div>
              <input
                type="password"
                required
                autoComplete="new-password" // ✅ FIX 3
                className="block w-full pl-10 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white"
                placeholder="Password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <FaCheckCircle />
              </div>
              <input
                type="password"
                required
                autoComplete="new-password" // ✅ FIX 4
                className="block w-full pl-10 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    confirmPassword: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group w-full flex justify-center py-3 px-4 rounded-lg bg-indigo-600 text-white"
          >
            {loading ? (
              <FaSpinner className="animate-spin h-5 w-5" />
            ) : (
              <span className="flex items-center gap-2">
                Register <FaArrowRight />
              </span>
            )}
          </button>
        </form>

        <p className="text-center text-slate-400 text-sm">
          Already have an account?{" "}
          <Link to="/user-login" className="text-indigo-400">
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default UserRegister;
