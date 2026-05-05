// src/pages/AdminDashboard.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import * as api from "../services/api";

const statCard = (label, value, icon, color) => (
  <div key={label} className={`bg-stone-900 border border-stone-800 rounded-2xl p-6 flex items-center gap-4`}>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>{icon}</div>
    <div>
      <p className="text-stone-500 text-xs uppercase tracking-widest font-semibold">{label}</p>
      <p className="text-3xl font-bold text-stone-100 mt-0.5">{value}</p>
    </div>
  </div>
);

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate("/"); return; }
    if (!user.isAdmin) { navigate("/dashboard"); return; }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [statsRes, resumesRes] = await Promise.all([api.getAdminStats(), api.getAdminResumes()]);
      setStats(statsRes);
      setResumes(resumesRes.resumes);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const fmtDate = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  if (loading) return <div className="min-h-screen bg-stone-950 flex items-center justify-center text-stone-400" style={{ fontFamily: "'DM Sans', sans-serif" }}>Loading…</div>;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap');`}</style>

      {/* Header */}
      <header className="border-b border-stone-800 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-stone-900 font-bold text-sm">R</div>
          <span className="font-bold">ResumeAI</span>
          <span className="bg-amber-500/20 text-amber-400 text-xs font-bold px-2 py-0.5 rounded border border-amber-500/30">ADMIN</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/dashboard")} className="text-xs text-stone-400 hover:text-stone-200 border border-stone-700 px-3 py-1.5 rounded-lg">← Dashboard</button>
          <button onClick={() => { logout(); navigate("/"); }} className="text-xs text-stone-500 hover:text-stone-300 border border-stone-700 px-3 py-1.5 rounded-lg">Sign out</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold mb-8" style={{ fontFamily: "'Playfair Display', serif" }}>Admin Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {statCard("Total Resumes", stats?.totalResumes ?? 0, "📄", "bg-amber-500/20")}
          {statCard("Total Users", stats?.totalUsers ?? 0, "👥", "bg-blue-500/20")}
          {statCard("Recent Signups", stats?.recentSignups?.length ?? 0, "🆕", "bg-green-500/20")}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-stone-900 border border-stone-800 rounded-xl p-1 w-fit">
          {["overview", "resumes"].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all
              ${tab === t ? "bg-amber-500 text-stone-900" : "text-stone-500 hover:text-stone-300"}`}>
              {t}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === "overview" && (
          <div className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-800">
              <h2 className="font-bold text-stone-100">Recent Signups</h2>
              <p className="text-xs text-stone-500 mt-0.5">Last 10 registered users</p>
            </div>
            <div className="divide-y divide-stone-800">
              {stats?.recentSignups?.length === 0 && <p className="text-stone-500 text-sm p-6">No users yet.</p>}
              {stats?.recentSignups?.map(u => (
                <div key={u._id} className="px-6 py-4 flex items-center justify-between hover:bg-stone-800/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 font-bold text-sm">
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-stone-200">{u.name}</p>
                      <p className="text-xs text-stone-500">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold
                      ${u.provider === "google" ? "bg-blue-500/20 text-blue-400" : "bg-stone-700 text-stone-400"}`}>
                      {u.provider}
                    </span>
                    <span className="text-xs text-stone-600">{fmtDate(u.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Resumes Tab */}
        {tab === "resumes" && (
          <div className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-800 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-stone-100">All Resumes</h2>
                <p className="text-xs text-stone-500 mt-0.5">{resumes.length} total</p>
              </div>
            </div>
            <div className="divide-y divide-stone-800">
              {resumes.length === 0 && <p className="text-stone-500 text-sm p-6">No resumes yet.</p>}
              {resumes.map(r => (
                <div key={r._id} className="px-6 py-4 flex items-center justify-between hover:bg-stone-800/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-stone-800 flex items-center justify-center text-lg">📄</div>
                    <div>
                      <p className="text-sm font-semibold text-stone-200">{r.title}</p>
                      <p className="text-xs text-stone-500">{r.user?.name} · {r.user?.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold capitalize
                      ${r.template === "modern" ? "bg-purple-500/20 text-purple-400" : "bg-stone-700 text-stone-400"}`}>
                      {r.template}
                    </span>
                    {r.isPublic && <span className="text-xs px-2 py-1 rounded-full font-semibold bg-green-500/20 text-green-400">Public</span>}
                    <span className="text-xs text-stone-600">{fmtDate(r.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
