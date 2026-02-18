// src/App.jsx
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Home from "./pages/Home";
import FeatureBoard from "./pages/FeatureBoard";
import Roadmap from "./pages/Roadmap";
import SubmitFeature from "./pages/SubmitFeature";
import AdminDashboard from "./pages/AdminDashboard";
import UserLogin from "./pages/UserLogin";
import UserRegister from "./pages/UserRegister";
import AdminLogin from "./pages/AdminLogin";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/user-login" element={<UserLogin />} />
        <Route path="/register" element={<UserRegister />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/contact" element={<Contact />} />

        {/* Protected Routes */}
        <Route
          path="/features"
          element={<ProtectedRoute><FeatureBoard /></ProtectedRoute>}
        />
        <Route
          path="/roadmap"
          element={<ProtectedRoute><Roadmap /></ProtectedRoute>}
        />
        <Route
          path="/submit"
          element={<ProtectedRoute><SubmitFeature /></ProtectedRoute>}
        />

        {/* Admin Only */}
        <Route
          path="/admin"
          element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>}
        />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
