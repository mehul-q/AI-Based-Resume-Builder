// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import BuilderPage from "./pages/BuilderPage";
import PublicResume from "./pages/PublicResume";
import AdminDashboard from "./pages/AdminDashboard";

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-stone-950 flex items-center justify-center text-stone-400"
      style={{ fontFamily: "'DM Sans', sans-serif" }}>
      Loading…
    </div>
  );
  return user ? children : <Navigate to="/" replace />;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-stone-950 flex items-center justify-center text-stone-400"
      style={{ fontFamily: "'DM Sans', sans-serif" }}>
      Loading…
    </div>
  );
  if (!user) return <Navigate to="/" replace />;
  if (!user.isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AuthPage />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/builder/:id" element={<PrivateRoute><BuilderPage /></PrivateRoute>} />
          <Route path="/r/:publicId" element={<PublicResume />} />
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
