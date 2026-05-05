// src/pages/BuilderPage.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import * as api from "../services/api";

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

async function callAI(prompt, systemPrompt = "") {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${GROQ_API_KEY}` },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt || "You are a professional resume writer. Be concise and impactful." },
        { role: "user", content: prompt }
      ],
      max_tokens: 1000,
    }),
  });
  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

const inputCls = "w-full bg-stone-900 border border-stone-700 rounded-lg px-3 py-2 text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors text-sm";
const labelCls = "block text-xs font-semibold text-stone-400 uppercase tracking-widest mb-1";
const btnSecondary = "bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-600 font-semibold px-4 py-2 rounded-lg text-sm transition-all";

function useAutoSave(resumeId, data, title, template, enabled) {
  const timerRef = useRef(null);
  const [status, setStatus] = useState("idle");
  const save = useCallback(async () => {
    if (!resumeId || !enabled) return;
    setStatus("saving");
    try { await api.autoSave(resumeId, data, title, template); setStatus("saved"); setTimeout(() => setStatus("idle"), 2000); }
    catch { setStatus("idle"); }
  }, [resumeId, data, title, template, enabled]);
  useEffect(() => {
    if (!enabled) return;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(save, 2000);
    return () => clearTimeout(timerRef.current);
  }, [data, title, template, save, enabled]);
  return status;
}

// ── Template 1: Classic ──────────────────────────────────────────────────────
function Template1({ data }) {
  const { personal, experience, education, skills } = data;
  return (
    <div className="bg-white text-stone-900 p-10 min-h-[900px]" style={{ fontFamily: "'Georgia', serif" }}>
      <div className="border-b-2 border-stone-800 pb-4 mb-5">
        <h1 className="text-3xl font-bold">{personal.name || "Your Name"}</h1>
        <p className="text-amber-700 font-semibold text-sm mt-1">{personal.title || "Your Title"}</p>
        <div className="flex flex-wrap gap-3 mt-2 text-xs text-stone-600">
          {personal.email && <span>✉ {personal.email}</span>}
          {personal.phone && <span>📞 {personal.phone}</span>}
          {personal.location && <span>📍 {personal.location}</span>}
          {personal.linkedin && <span>🔗 {personal.linkedin}</span>}
        </div>
      </div>
      {personal.summary && <section className="mb-5"><h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-2">Summary</h2><p className="text-sm leading-relaxed text-stone-700">{personal.summary}</p></section>}
      {experience?.some(e => e.company || e.role) && (
        <section className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-3">Experience</h2>
          {experience.filter(e => e.company || e.role).map((exp, i) => (
            <div key={i} className="mb-3">
              <div className="flex justify-between"><span className="font-bold text-sm">{exp.role} <span className="font-normal text-stone-600">· {exp.company}</span></span><span className="text-xs text-stone-500">{exp.duration}</span></div>
              {exp.bullets && <ul className="mt-1">{exp.bullets.split("\n").filter(Boolean).map((b, j) => <li key={j} className="text-xs text-stone-700 pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-amber-600 leading-relaxed">{b.replace(/^[•\-–]\s*/, "")}</li>)}</ul>}
            </div>
          ))}
        </section>
      )}
      {education?.some(e => e.institution) && (
        <section className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-2">Education</h2>
          {education.filter(e => e.institution).map((edu, i) => <div key={i} className="flex justify-between text-sm"><span><span className="font-bold">{edu.degree}</span> · {edu.institution}</span><span className="text-xs text-stone-500">{edu.year}</span></div>)}
        </section>
      )}
      {skills?.length > 0 && <section><h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-2">Skills</h2><p className="text-xs text-stone-700">{skills.join(" · ")}</p></section>}
    </div>
  );
}

// ── Template 2: Modern ───────────────────────────────────────────────────────
function Template2({ data }) {
  const { personal, experience, education, skills } = data;
  return (
    <div className="min-h-[900px] flex" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="w-56 bg-slate-800 text-white p-7 flex-shrink-0">
        <div className="w-16 h-16 rounded-full bg-amber-500 flex items-center justify-center text-2xl font-bold text-slate-900 mb-4">{personal.name?.[0] || "?"}</div>
        <h1 className="text-lg font-bold leading-tight">{personal.name || "Your Name"}</h1>
        <p className="text-amber-400 text-xs mt-1 font-semibold">{personal.title}</p>
        <div className="mt-5 space-y-1.5">
          {personal.email && <p className="text-xs text-slate-300">✉ {personal.email}</p>}
          {personal.phone && <p className="text-xs text-slate-300">📞 {personal.phone}</p>}
          {personal.location && <p className="text-xs text-slate-300">📍 {personal.location}</p>}
          {personal.linkedin && <p className="text-xs text-slate-300">🔗 {personal.linkedin}</p>}
        </div>
        {skills?.length > 0 && <div className="mt-7"><h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Skills</h3><div className="flex flex-wrap gap-1">{skills.map(s => <span key={s} className="bg-slate-700 text-amber-300 text-xs px-2 py-0.5 rounded">{s}</span>)}</div></div>}
        {education?.some(e => e.institution) && <div className="mt-7"><h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Education</h3>{education.filter(e => e.institution).map((edu, i) => <div key={i} className="mb-2"><p className="text-xs font-bold text-white">{edu.degree}</p><p className="text-xs text-slate-400">{edu.institution}</p><p className="text-xs text-slate-500">{edu.year}</p></div>)}</div>}
      </div>
      <div className="flex-1 bg-white p-9">
        {personal.summary && <section className="mb-7"><h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 border-b border-slate-200 pb-1">About</h2><p className="text-sm text-slate-700 leading-relaxed">{personal.summary}</p></section>}
        {experience?.some(e => e.company || e.role) && (
          <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 border-b border-slate-200 pb-1">Experience</h2>
            {experience.filter(e => e.company || e.role).map((exp, i) => (
              <div key={i} className="mb-5">
                <div className="flex justify-between items-baseline"><div><span className="font-bold text-sm text-slate-800">{exp.role}</span><span className="text-sm text-slate-500"> · {exp.company}</span></div><span className="text-xs text-slate-400">{exp.duration}</span></div>
                {exp.bullets && <ul className="mt-1.5">{exp.bullets.split("\n").filter(Boolean).map((b, j) => <li key={j} className="text-xs text-slate-600 pl-3 relative before:content-['▸'] before:absolute before:left-0 before:text-amber-500 leading-relaxed">{b.replace(/^[•\-–]\s*/, "")}</li>)}</ul>}
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

// ── Share Panel ──────────────────────────────────────────────────────────────
function SharePanel({ resumeId, isPublic, publicId, onClose, onUpdate }) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareUrl = publicId ? `${window.location.origin}/r/${publicId}` : null;

  const handleGenerate = async () => {
    setLoading(true);
    try { const { publicId } = await api.generateShareLink(resumeId); onUpdate({ isPublic: true, publicId }); }
    catch (e) { alert(e.message); }
    finally { setLoading(false); }
  };

  const handleDisable = async () => {
    setLoading(true);
    try { await api.disableShareLink(resumeId); onUpdate({ isPublic: false }); }
    catch (e) { alert(e.message); }
    finally { setLoading(false); }
  };

  const copy = () => { navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="bg-stone-900 border border-stone-700 rounded-2xl p-6 w-96 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-5">
          <h3 className="font-bold text-stone-100">Share Resume</h3>
          <button onClick={onClose} className="text-stone-500 hover:text-stone-300">✕</button>
        </div>
        {!isPublic || !publicId ? (
          <div className="text-center py-4">
            <div className="text-4xl mb-3">🔗</div>
            <p className="text-stone-400 text-sm mb-5">Generate a public link anyone can view — no login required.</p>
            <button onClick={handleGenerate} disabled={loading} className="bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold px-6 py-2.5 rounded-lg text-sm transition-all disabled:opacity-40">
              {loading ? "Generating…" : "Generate Share Link"}
            </button>
          </div>
        ) : (
          <div>
            <p className="text-xs text-green-400 font-semibold mb-3">● Link is active</p>
            <div className="flex gap-2 mb-4">
              <input readOnly value={shareUrl} className="flex-1 bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-stone-300 text-xs focus:outline-none" />
              <button onClick={copy} className="bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold px-4 py-2 rounded-lg text-xs transition-all">
                {copied ? "✓" : "Copy"}
              </button>
            </div>
            <button onClick={handleDisable} disabled={loading} className="text-xs text-red-400 hover:text-red-300 transition-colors disabled:opacity-40">
              {loading ? "Disabling…" : "Disable link"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Version Panel ─────────────────────────────────────────────────────────────
function VersionPanel({ resumeId, onRestore, onClose }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState(null);
  useEffect(() => { api.getVersions(resumeId).then(({ versions }) => setVersions(versions)).finally(() => setLoading(false)); }, [resumeId]);
  const handleRestore = async (idx) => {
    if (!confirm("Restore this version?")) return;
    setRestoring(idx);
    try { const { resume } = await api.restoreVersion(resumeId, idx); onRestore(resume.data); onClose(); }
    catch (e) { alert(e.message); } finally { setRestoring(null); }
  };
  const fmtDate = (d) => new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-end" onClick={onClose}>
      <div className="bg-stone-900 border-l border-stone-700 w-80 h-full overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6"><h3 className="font-bold text-stone-100">Version History</h3><button onClick={onClose} className="text-stone-500 hover:text-stone-300">✕</button></div>
        {loading ? <p className="text-stone-500 text-sm">Loading…</p> :
          versions.length === 0 ? <p className="text-stone-500 text-sm">No versions saved yet.</p> :
          <div className="space-y-3">{versions.map((v, i) => <div key={i} className="bg-stone-800 rounded-lg p-3"><p className="text-sm font-semibold text-stone-200">{v.label}</p><p className="text-xs text-stone-500 mt-0.5">{fmtDate(v.savedAt)}</p><button onClick={() => handleRestore(versions.length - 1 - i)} disabled={restoring !== null} className="text-xs text-amber-400 hover:text-amber-300 mt-2 transition-colors disabled:opacity-40">{restoring === i ? "Restoring…" : "Restore →"}</button></div>)}</div>}
      </div>
    </div>
  );
}

const TABS = ["Personal", "Experience", "Education", "Skills"];
const emptyData = {
  personal: { name: "", title: "", email: "", phone: "", location: "", linkedin: "", summary: "" },
  experience: [{ company: "", role: "", duration: "", bullets: "" }],
  education: [{ institution: "", degree: "", year: "" }],
  skills: [],
  jobDescription: "",
};

export default function BuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);
  const [title, setTitle] = useState("Untitled Resume");
  const [template, setTemplate] = useState("classic");
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(null);
  const [showVersions, setShowVersions] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [shareInfo, setShareInfo] = useState({ isPublic: false, publicId: null });
  const [savingVersion, setSavingVersion] = useState(false);
  const [newSkill, setNewSkill] = useState("");

  const autoSaveStatus = useAutoSave(id, data, title, template, !loading);

  useEffect(() => {
    api.getResume(id)
      .then(({ resume }) => { setTitle(resume.title); setData(resume.data || emptyData); setTemplate(resume.template || "classic"); setShareInfo({ isPublic: resume.isPublic, publicId: resume.publicId }); })
      .catch(() => navigate("/dashboard"))
      .finally(() => setLoading(false));
  }, [id]);

  const updatePersonal = (key, val) => setData(d => ({ ...d, personal: { ...d.personal, [key]: val } }));
  const updateExp = (i, key, val) => setData(d => { const e = [...d.experience]; e[i] = { ...e[i], [key]: val }; return { ...d, experience: e }; });
  const updateEdu = (i, key, val) => setData(d => { const e = [...d.education]; e[i] = { ...e[i], [key]: val }; return { ...d, education: e }; });

  const handleSaveVersion = async () => {
    const label = prompt("Label for this version:", `v${new Date().toLocaleDateString()}`);
    if (label === null) return;
    setSavingVersion(true);
    try { await api.saveVersion(id, data, title, label || undefined); alert("Version saved!"); }
    catch (e) { alert(e.message); } finally { setSavingVersion(false); }
  };

  const generateSummary = async () => {
    if (!data.personal.title) return alert("Add your job title first.");
    setAiLoading("summary");
    const result = await callAI(`Write a 2-3 sentence professional resume summary for a ${data.personal.title}. Make it impactful and ATS-friendly.`);
    updatePersonal("summary", result.trim()); setAiLoading(null);
  };

  const improveBullets = async (i) => {
    if (!data.experience[i].bullets) return alert("Add bullet points first.");
    setAiLoading(`bullets-${i}`);
    const result = await callAI(`Rewrite these resume bullet points to be more impactful for a ${data.experience[i].role || "professional"}:\n\n${data.experience[i].bullets}`, "Return only improved bullet points, one per line, starting with action verbs.");
    updateExp(i, "bullets", result.trim()); setAiLoading(null);
  };

  const suggestSkills = async () => {
    if (!data.personal.title) return alert("Add your job title first.");
    setAiLoading("skills");
    const result = await callAI(`List 10 relevant skills for a ${data.personal.title}. Return only skill names, comma-separated.`);
    const suggested = result.split(",").map(s => s.trim()).filter(Boolean);
    setData(d => ({ ...d, skills: [...new Set([...d.skills, ...suggested])] })); setAiLoading(null);
  };

  const tailorToJob = async () => {
    if (!data.jobDescription) return alert("Paste a job description first.");
    setAiLoading("tailor");
    const result = await callAI(`Extract 10 key skills from this job description:\n\n${data.jobDescription}\n\nReturn only skill names, comma-separated.`);
    const suggested = result.split(",").map(s => s.trim()).filter(Boolean);
    setData(d => ({ ...d, skills: [...new Set([...d.skills, ...suggested])] })); setAiLoading(null);
  };

  if (loading) return <div className="min-h-screen bg-stone-950 flex items-center justify-center text-stone-400" style={{ fontFamily: "'DM Sans', sans-serif" }}>Loading resume…</div>;

  const ResumePreview = template === "modern" ? Template2 : Template1;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap');`}</style>

      {/* Header */}
      <header className="border-b border-stone-800 px-6 py-3 flex items-center gap-4">
        <button onClick={() => navigate("/dashboard")} className="text-stone-500 hover:text-stone-300 text-sm">← Dashboard</button>
        <input className="bg-transparent text-stone-100 font-bold text-sm focus:outline-none focus:bg-stone-800 px-2 py-1 rounded flex-1 max-w-xs" value={title} onChange={e => setTitle(e.target.value)} />

        {/* Template switcher */}
        <div className="flex gap-1 bg-stone-800 border border-stone-700 rounded-lg p-1 ml-auto">
          {["classic", "modern"].map(t => (
            <button key={t} onClick={() => setTemplate(t)}
              className={`px-3 py-1 rounded text-xs font-bold capitalize transition-all
              ${template === t ? "bg-amber-500 text-stone-900" : "text-stone-500 hover:text-stone-300"}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {autoSaveStatus === "saving" && <span className="text-xs text-stone-500 animate-pulse">Saving…</span>}
          {autoSaveStatus === "saved" && <span className="text-xs text-green-400">● Saved</span>}
          <button onClick={() => setShowShare(true)} className={`text-xs border px-3 py-1.5 rounded-lg transition-colors ${shareInfo.isPublic ? "border-green-500/50 text-green-400 hover:bg-green-500/10" : "border-stone-700 text-stone-400 hover:text-stone-200"}`}>
            {shareInfo.isPublic ? "🔗 Shared" : "Share"}
          </button>
          <button onClick={() => setShowVersions(true)} className="text-xs text-stone-400 hover:text-stone-200 border border-stone-700 px-3 py-1.5 rounded-lg">History</button>
          <button onClick={handleSaveVersion} disabled={savingVersion} className="text-xs bg-stone-700 hover:bg-stone-600 text-stone-200 px-3 py-1.5 rounded-lg disabled:opacity-40">
            {savingVersion ? "Saving…" : "Save Version"}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: Form */}
        <div className="w-[480px] flex-shrink-0 overflow-y-auto border-r border-stone-800">
          <div className="flex border-b border-stone-800 px-4 pt-4">
            {TABS.map((t, i) => (
              <button key={t} onClick={() => setTab(i)}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-widest transition-colors border-b-2 -mb-px
                ${tab === i ? "text-amber-400 border-amber-500" : "text-stone-500 border-transparent hover:text-stone-300"}`}>{t}</button>
            ))}
          </div>

          <div className="p-6 space-y-5">
            {tab === 0 && <>
              <div className="grid grid-cols-2 gap-3">
                {[["Full Name","name","Jane Doe"],["Job Title","title","Senior PM"]].map(([l,k,p]) => (
                  <div key={k}><label className={labelCls}>{l}</label><input className={inputCls} placeholder={p} value={data.personal[k]} onChange={e => updatePersonal(k, e.target.value)} /></div>
                ))}
                {[["Email","email","jane@email.com"],["Phone","phone","+1 234 567"],["Location","location","New York"],["LinkedIn","linkedin","linkedin.com/in/jane"]].map(([l,k,p]) => (
                  <div key={k}><label className={labelCls}>{l}</label><input className={inputCls} placeholder={p} value={data.personal[k]} onChange={e => updatePersonal(k, e.target.value)} /></div>
                ))}
              </div>
              <div>
                <div className="flex justify-between mb-1"><label className={labelCls}>Summary</label>
                  <button onClick={generateSummary} disabled={!!aiLoading} className="text-xs text-amber-400 hover:text-amber-300 disabled:opacity-40">{aiLoading === "summary" ? "Generating…" : "✦ Generate"}</button>
                </div>
                <textarea className={inputCls + " resize-none h-24"} placeholder="Professional summary…" value={data.personal.summary} onChange={e => updatePersonal("summary", e.target.value)} />
              </div>
            </>}

            {tab === 1 && <>
              {data.experience.map((exp, i) => (
                <div key={i} className="bg-stone-900 border border-stone-700 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between"><span className="text-xs font-bold text-amber-500">Position {i+1}</span>
                    {data.experience.length > 1 && <button onClick={() => setData(d => ({...d, experience: d.experience.filter((_,j)=>j!==i)}))} className="text-xs text-red-400">✕</button>}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[["Company","company","Acme Corp"],["Role","role","PM"],["Duration","duration","2020-Present"]].map(([l,k,p]) => (
                      <div key={k} className={k==="duration"?"col-span-2":""}><label className={labelCls}>{l}</label><input className={inputCls} placeholder={p} value={exp[k]} onChange={e => updateExp(i,k,e.target.value)} /></div>
                    ))}
                  </div>
                  <div>
                    <div className="flex justify-between mb-1"><label className={labelCls}>Bullets</label>
                      <button onClick={() => improveBullets(i)} disabled={!!aiLoading} className="text-xs text-amber-400 hover:text-amber-300 disabled:opacity-40">{aiLoading === `bullets-${i}` ? "Improving…" : "✦ Improve"}</button>
                    </div>
                    <textarea className={inputCls + " resize-none h-24"} placeholder={"• Led team...\n• Increased revenue..."} value={exp.bullets} onChange={e => updateExp(i,"bullets",e.target.value)} />
                  </div>
                </div>
              ))}
              <button onClick={() => setData(d => ({...d, experience: [...d.experience, {company:"",role:"",duration:"",bullets:""}]}))} className={btnSecondary}>+ Add Position</button>
            </>}

            {tab === 2 && <>
              {data.education.map((edu, i) => (
                <div key={i} className="bg-stone-900 border border-stone-700 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between"><span className="text-xs font-bold text-amber-500">Entry {i+1}</span>
                    {data.education.length > 1 && <button onClick={() => setData(d => ({...d, education: d.education.filter((_,j)=>j!==i)}))} className="text-xs text-red-400">✕</button>}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[["Institution","institution","MIT","col-span-2"],["Degree","degree","B.S. CS"],["Year","year","2018"]].map(([l,k,p,cls]) => (
                      <div key={k} className={cls||""}><label className={labelCls}>{l}</label><input className={inputCls} placeholder={p} value={edu[k]} onChange={e => updateEdu(i,k,e.target.value)} /></div>
                    ))}
                  </div>
                </div>
              ))}
              <button onClick={() => setData(d => ({...d, education: [...d.education, {institution:"",degree:"",year:""}]}))} className={btnSecondary}>+ Add Education</button>
            </>}

            {tab === 3 && <>
              <div className="flex justify-between items-center">
                <label className={labelCls}>Skills</label>
                <button onClick={suggestSkills} disabled={!!aiLoading} className="text-xs text-amber-400 hover:text-amber-300 disabled:opacity-40">{aiLoading === "skills" ? "Suggesting…" : "✦ Suggest by Role"}</button>
              </div>
              <div className="flex gap-2">
                <input className={inputCls} placeholder="Add a skill…" value={newSkill} onChange={e => setNewSkill(e.target.value)}
                  onKeyDown={e => { if(e.key==="Enter"&&newSkill.trim()){setData(d=>({...d,skills:[...new Set([...d.skills,newSkill.trim()])]}));setNewSkill("");}}} />
                <button onClick={() => {if(newSkill.trim()){setData(d=>({...d,skills:[...new Set([...d.skills,newSkill.trim()])]}));setNewSkill("");}}} className={btnSecondary}>Add</button>
              </div>
              <div className="flex flex-wrap gap-2 min-h-[48px] bg-stone-900 border border-stone-700 rounded-lg p-3">
                {data.skills.map(s => <span key={s} className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">{s}<button onClick={() => setData(d=>({...d,skills:d.skills.filter(x=>x!==s)}))} className="hover:text-red-400">✕</button></span>)}
              </div>
              <div>
                <div className="flex justify-between mb-1"><label className={labelCls}>Job Description (ATS)</label>
                  <button onClick={tailorToJob} disabled={!!aiLoading} className="text-xs text-amber-400 hover:text-amber-300 disabled:opacity-40">{aiLoading === "tailor" ? "Tailoring…" : "✦ Tailor to Job"}</button>
                </div>
                <textarea className={inputCls + " resize-none h-24"} placeholder="Paste job description…" value={data.jobDescription||""} onChange={e => setData(d=>({...d,jobDescription:e.target.value}))} />
              </div>
            </>}
          </div>
        </div>

        {/* Right: Preview */}
        <div className="flex-1 overflow-y-auto bg-stone-900/30 p-8">
          <div className="max-w-3xl mx-auto rounded-xl overflow-hidden shadow-2xl border border-stone-700">
            <ResumePreview data={data} />
          </div>
        </div>
      </div>

      {showVersions && <VersionPanel resumeId={id} onRestore={restored => setData(restored)} onClose={() => setShowVersions(false)} />}
      {showShare && <SharePanel resumeId={id} isPublic={shareInfo.isPublic} publicId={shareInfo.publicId} onClose={() => setShowShare(false)} onUpdate={info => setShareInfo(s => ({ ...s, ...info }))} />}
    </div>
  );
}
