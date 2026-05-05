// src/pages/AuthPage.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import * as api from "../services/api";

const inputCls = "w-full bg-stone-900 border border-stone-700 rounded-lg px-4 py-3 text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors text-sm";
const btnPrimary = "w-full bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold py-3 rounded-lg text-sm transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-40";

export default function AuthPage() {
  const [mode, setMode] = useState("login"); // login | register
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginUser, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate("/dashboard"); }, [user]);

  // Load Google Identity Services script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => {
      window.google?.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
      });
      window.google?.accounts.id.renderButton(
        document.getElementById("google-btn"),
        { theme: "filled_black", size: "large", width: 340, text: "continue_with" }
      );
    };
    document.body.appendChild(script);
    return () => document.body.removeChild(script);
  }, []);

  const handleGoogleResponse = async ({ credential }) => {
    setLoading(true); setError("");
    try {
      const { token, user } = await api.googleLogin(credential);
      loginUser(token, user);
      navigate("/dashboard");
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const handleSubmit = async () => {
    setError(""); setLoading(true);
    try {
      let result;
      if (mode === "login") {
        result = await api.login(form.email, form.password);
      } else {
        if (!form.name) return setError("Name is required.");
        result = await api.register(form.name, form.email, form.password);
      }
      loginUser(result.token, result.user);
      navigate("/dashboard");
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-stone-950 flex items-center justify-center px-4"
      style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap');`}</style>

      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-stone-900 font-bold">R</div>
          <span className="text-xl font-bold text-stone-100">ResumeAI</span>
        </div>

        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-7 shadow-2xl">
          <h2 className="text-xl font-bold text-stone-100 mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
            {mode === "login" ? "Welcome back" : "Create account"}
          </h2>
          <p className="text-stone-500 text-xs mb-6">
            {mode === "login" ? "Sign in to access your resumes" : "Start building your perfect resume"}
          </p>

          {/* Google Button */}
          <div id="google-btn" className="mb-4 flex justify-center" />

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-stone-700" />
            <span className="text-xs text-stone-600">or</span>
            <div className="flex-1 h-px bg-stone-700" />
          </div>

          <div className="space-y-3">
            {mode === "register" && (
              <input className={inputCls} placeholder="Full name" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            )}
            <input className={inputCls} type="email" placeholder="Email address" value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              onKeyDown={e => e.key === "Enter" && handleSubmit()} />
            <input className={inputCls} type="password" placeholder="Password" value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              onKeyDown={e => e.key === "Enter" && handleSubmit()} />
          </div>

          {error && <p className="text-red-400 text-xs mt-3">{error}</p>}

          <button onClick={handleSubmit} disabled={loading} className={btnPrimary + " mt-5"}>
            {loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}
          </button>

          <p className="text-center text-xs text-stone-500 mt-4">
            {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
            <button onClick={() => { setMode(m => m === "login" ? "register" : "login"); setError(""); }}
              className="text-amber-400 hover:text-amber-300 font-semibold">
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
