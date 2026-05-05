// src/pages/Dashboard.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import * as api from "../services/api";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => { fetchResumes(); }, []);

  const fetchResumes = async () => {
    try {
      const { resumes } = await api.getResumes();
      setResumes(resumes);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const createNew = async () => {
    setCreating(true);
    try {
      const { resume } = await api.createResume("Untitled Resume", {
        personal: { name: "", title: "", email: "", phone: "", location: "", linkedin: "", summary: "" },
        experience: [{ company: "", role: "", duration: "", bullets: "" }],
        education: [{ institution: "", degree: "", year: "" }],
        skills: [],
      }, "classic");
      navigate(`/builder/${resume._id}`);
    } catch (e) { console.error(e); }
    finally { setCreating(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this resume? This cannot be undone.")) return;
    setDeleting(id);
    try { await api.deleteResume(id); setResumes(r => r.filter(x => x._id !== id)); }
    catch (e) { console.error(e); }
    finally { setDeleting(null); }
  };

  const fmtDate = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap');`}</style>

      {/* Header */}
      <header className="border-b border-stone-800 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-stone-900 font-bold text-sm">R</div>
          <span className="font-bold">ResumeAI</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-stone-400">Hi, {user?.name?.split(" ")[0]} 👋</span>
          {user?.isAdmin && (
            <button onClick={() => navigate("/admin")}
              className="text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30 px-3 py-1.5 rounded-lg transition-colors font-semibold">
              Admin Panel
            </button>
          )}
          <button onClick={() => { logout(); navigate("/"); }}
            className="text-xs text-stone-500 hover:text-stone-300 border border-stone-700 px-3 py-1.5 rounded-lg transition-colors">
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>My Resumes</h1>
            <p className="text-stone-500 text-sm mt-1">{resumes.length} resume{resumes.length !== 1 ? "s" : ""}</p>
          </div>
          <button onClick={createNew} disabled={creating}
            className="bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold px-5 py-2.5 rounded-lg text-sm transition-all hover:scale-105 active:scale-95 disabled:opacity-40">
            {creating ? "Creating…" : "+ New Resume"}
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3].map(i => <div key={i} className="bg-stone-900 border border-stone-800 rounded-2xl h-40 animate-pulse" />)}
          </div>
        ) : resumes.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-5xl mb-4">📄</div>
            <h3 className="text-lg font-semibold text-stone-300 mb-2">No resumes yet</h3>
            <p className="text-stone-500 text-sm mb-6">Create your first resume to get started</p>
            <button onClick={createNew} className="bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold px-6 py-2.5 rounded-lg text-sm">Create Resume</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {resumes.map(r => (
              <div key={r._id}
                className="bg-stone-900 border border-stone-800 hover:border-amber-500/50 rounded-2xl p-5 cursor-pointer transition-all hover:shadow-lg hover:shadow-amber-500/5 group"
                onClick={() => navigate(`/builder/${r._id}`)}>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-12 bg-stone-800 rounded-lg flex items-center justify-center text-amber-500 group-hover:bg-amber-500/10 transition-colors text-xl">📄</div>
                  <button onClick={e => { e.stopPropagation(); handleDelete(r._id); }} disabled={deleting === r._id}
                    className="text-stone-600 hover:text-red-400 transition-colors text-xs opacity-0 group-hover:opacity-100">
                    {deleting === r._id ? "…" : "✕"}
                  </button>
                </div>
                <h3 className="font-bold text-stone-100 text-sm mb-1 truncate">{r.title}</h3>
                {r.data?.personal?.name && <p className="text-xs text-stone-500 truncate">{r.data.personal.name} · {r.data.personal.title || "No title"}</p>}

                {/* Badges */}
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize
                    ${r.template === "modern" ? "bg-purple-500/20 text-purple-400" : "bg-stone-700 text-stone-400"}`}>
                    {r.template || "classic"}
                  </span>
                  {r.isPublic && <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-green-500/20 text-green-400">🔗 Shared</span>}
                </div>

                <div className="mt-4 pt-3 border-t border-stone-800 flex items-center justify-between">
                  <span className="text-xs text-stone-600">Updated {fmtDate(r.updatedAt)}</span>
                  {r.lastAutoSaved && <span className="text-xs text-green-500/70">● Auto-saved</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
