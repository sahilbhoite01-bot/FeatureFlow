import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaTachometerAlt, FaLightbulb, FaMap, FaSignOutAlt, FaUsers, FaChartBar, FaClipboardList } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const AdminDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin-login");
  };

  const stats = [
    { title: "Total Users", count: 120, icon: <FaUsers />, color: "bg-blue-500" },
    { title: "Total Features", count: 45, icon: <FaLightbulb />, color: "bg-yellow-500" },
    { title: "Pending Requests", count: 8, icon: <FaClipboardList />, color: "bg-red-500" },
    { title: "Votes Cast", count: 1250, icon: <FaChartBar />, color: "bg-green-500" },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-900 text-white flex flex-col fixed h-full">
        <div className="p-6 border-b border-indigo-800">
          <h2 className="text-2xl font-bold tracking-tight">Admin Panel</h2>
          <span className="text-xs text-indigo-300 uppercase tracking-wider">Dashboard</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/admin" className="flex items-center gap-3 px-4 py-3 bg-indigo-800 rounded-lg text-white shadow-md">
            <FaTachometerAlt /> Dashboard
          </Link>
          <Link to="/features" className="flex items-center gap-3 px-4 py-3 text-indigo-100 hover:bg-indigo-800/50 hover:text-white rounded-lg transition-colors">
            <FaLightbulb /> Features
          </Link>
          <Link to="/roadmap" className="flex items-center gap-3 px-4 py-3 text-indigo-100 hover:bg-indigo-800/50 hover:text-white rounded-lg transition-colors">
            <FaMap /> Roadmap
          </Link>
        </nav>

        <div className="p-4 border-t border-indigo-800">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-300 hover:bg-indigo-800/50 hover:text-red-200 rounded-lg transition-colors"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Overview</h1>
            <p className="text-slate-500">Welcome back, Admin</p>
          </div>
          <div className="bg-indigo-100 text-indigo-800 px-4 py-1 rounded-full text-sm font-semibold border border-indigo-200">
            Admin Access
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <p className="text-slate-500 text-sm font-medium">{stat.title}</p>
                <h3 className="text-3xl font-bold text-slate-800 mt-1">{stat.count}</h3>
              </div>
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl ${stat.color} shadow-lg shadow-indigo-500/10`}>
                {stat.icon}
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activity Placeholder */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-xl font-bold text-slate-800 mb-4">Recent Activity</h3>
          <div className="space-y-4">
             {[1, 2, 3].map((i) => (
                 <div key={i} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors border-b border-slate-100 last:border-0">
                    <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                    <p className="text-slate-600 text-sm">
                        <span className="font-semibold text-slate-900">User {i}</span> submitted a new feature request.
                    </p>
                    <span className="ml-auto text-xs text-slate-400">2 hours ago</span>
                 </div>
             ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
