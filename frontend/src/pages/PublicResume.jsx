// src/pages/PublicResume.jsx
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getPublicResume } from "../services/api";

function Template1({ data }) {
  const { personal, experience, education, skills } = data;
  return (
    <div className="bg-white text-stone-900 p-10 min-h-screen" style={{ fontFamily: "'Georgia', serif" }}>
      <div className="border-b-2 border-stone-800 pb-4 mb-5">
        <h1 className="text-3xl font-bold">{personal?.name || "Name"}</h1>
        <p className="text-amber-700 font-semibold text-sm mt-1">{personal?.title}</p>
        <div className="flex flex-wrap gap-3 mt-2 text-xs text-stone-600">
          {personal?.email && <span>✉ {personal.email}</span>}
          {personal?.phone && <span>📞 {personal.phone}</span>}
          {personal?.location && <span>📍 {personal.location}</span>}
          {personal?.linkedin && <span>🔗 {personal.linkedin}</span>}
        </div>
      </div>
      {personal?.summary && <section className="mb-5"><h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-2">Summary</h2><p className="text-sm leading-relaxed">{personal.summary}</p></section>}
      {experience?.some(e => e.company || e.role) && (
        <section className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-3">Experience</h2>
          {experience.filter(e => e.company || e.role).map((exp, i) => (
            <div key={i} className="mb-3">
              <div className="flex justify-between"><span className="font-bold text-sm">{exp.role} <span className="font-normal text-stone-600">· {exp.company}</span></span><span className="text-xs text-stone-500">{exp.duration}</span></div>
              {exp.bullets && <ul className="mt-1">{exp.bullets.split("\n").filter(Boolean).map((b, j) => <li key={j} className="text-xs text-stone-700 pl-3 relative before:content-['•'] before:absolute before:left-0 leading-relaxed">{b.replace(/^[•\-–]\s*/, "")}</li>)}</ul>}
            </div>
          ))}
        </section>
      )}
      {education?.some(e => e.institution) && (
        <section className="mb-5">
          <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-2">Education</h2>
          {education.filter(e => e.institution).map((edu, i) => (
            <div key={i} className="flex justify-between text-sm"><span><span className="font-bold">{edu.degree}</span> · {edu.institution}</span><span className="text-xs text-stone-500">{edu.year}</span></div>
          ))}
        </section>
      )}
      {skills?.length > 0 && <section><h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-2">Skills</h2><p className="text-xs text-stone-700">{skills.join(" · ")}</p></section>}
    </div>
  );
}

function Template2({ data }) {
  const { personal, experience, education, skills } = data;
  return (
    <div className="min-h-screen" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');`}</style>
      <div className="flex min-h-screen">
        {/* Left sidebar */}
        <div className="w-64 bg-slate-800 text-white p-8 flex-shrink-0">
          <div className="w-20 h-20 rounded-full bg-amber-500 flex items-center justify-center text-3xl font-bold text-slate-900 mb-4">
            {personal?.name?.[0] || "?"}
          </div>
          <h1 className="text-xl font-bold leading-tight">{personal?.name}</h1>
          <p className="text-amber-400 text-sm mt-1 font-semibold">{personal?.title}</p>
          <div className="mt-6 space-y-2">
            {personal?.email && <p className="text-xs text-slate-300">✉ {personal.email}</p>}
            {personal?.phone && <p className="text-xs text-slate-300">📞 {personal.phone}</p>}
            {personal?.location && <p className="text-xs text-slate-300">📍 {personal.location}</p>}
            {personal?.linkedin && <p className="text-xs text-slate-300">🔗 {personal.linkedin}</p>}
          </div>
          {skills?.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {skills.map(s => <span key={s} className="bg-slate-700 text-amber-300 text-xs px-2 py-1 rounded">{s}</span>)}
              </div>
            </div>
          )}
          {education?.some(e => e.institution) && (
            <div className="mt-8">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">Education</h3>
              {education.filter(e => e.institution).map((edu, i) => (
                <div key={i} className="mb-3">
                  <p className="text-xs font-bold text-white">{edu.degree}</p>
                  <p className="text-xs text-slate-400">{edu.institution}</p>
                  <p className="text-xs text-slate-500">{edu.year}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* Main content */}
        <div className="flex-1 bg-white p-10">
          {personal?.summary && (
            <section className="mb-8">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 border-b border-slate-200 pb-1">About</h2>
              <p className="text-sm text-slate-700 leading-relaxed">{personal.summary}</p>
            </section>
          )}
          {experience?.some(e => e.company || e.role) && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-200 pb-1">Experience</h2>
              {experience.filter(e => e.company || e.role).map((exp, i) => (
                <div key={i} className="mb-5">
                  <div className="flex justify-between items-baseline">
                    <div><span className="font-bold text-sm text-slate-800">{exp.role}</span><span className="text-sm text-slate-500"> · {exp.company}</span></div>
                    <span className="text-xs text-slate-400">{exp.duration}</span>
                  </div>
                  {exp.bullets && <ul className="mt-2 space-y-1">{exp.bullets.split("\n").filter(Boolean).map((b, j) => <li key={j} className="text-xs text-slate-600 pl-3 relative before:content-['▸'] before:absolute before:left-0 before:text-amber-500 leading-relaxed">{b.replace(/^[•\-–]\s*/, "")}</li>)}</ul>}
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PublicResume() {
  const { publicId } = useParams();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getPublicResume(publicId)
      .then(({ resume }) => setResume(resume))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [publicId]);

  if (loading) return <div className="min-h-screen bg-stone-950 flex items-center justify-center text-stone-400" style={{ fontFamily: "'DM Sans', sans-serif" }}>Loading resume…</div>;

  if (error) return (
    <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center text-center px-4" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="text-5xl mb-4">🔗</div>
      <h2 className="text-xl font-bold text-stone-100 mb-2">Resume not found</h2>
      <p className="text-stone-500 text-sm mb-6">This link may have been disabled or doesn't exist.</p>
      <Link to="/" className="bg-amber-500 hover:bg-amber-400 text-stone-900 font-bold px-5 py-2 rounded-lg text-sm">Go Home</Link>
    </div>
  );

  return (
    <div>
      {/* Top bar */}
      <div className="bg-stone-900 border-b border-stone-700 px-6 py-3 flex items-center justify-between" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-amber-500 rounded flex items-center justify-center text-stone-900 font-bold text-xs">R</div>
          <span className="text-stone-300 text-sm font-semibold">{resume.title}</span>
        </div>
        <Link to="/" className="text-xs text-amber-400 hover:text-amber-300">Create your own →</Link>
      </div>
      {resume.template === "modern" ? <Template2 data={resume.data} /> : <Template1 data={resume.data} />}
    </div>
  );
}
