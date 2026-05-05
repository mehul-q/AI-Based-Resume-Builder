const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getToken = () => localStorage.getItem("token");

const headers = (extra = {}) => ({
  "Content-Type": "application/json",
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  ...extra,
});

const handle = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

// Auth
export const register = (name, email, password) =>
  fetch(`${BASE}/auth/register`, { method: "POST", headers: headers(), body: JSON.stringify({ name, email, password }) }).then(handle);
export const login = (email, password) =>
  fetch(`${BASE}/auth/login`, { method: "POST", headers: headers(), body: JSON.stringify({ email, password }) }).then(handle);
export const googleLogin = (credential) =>
  fetch(`${BASE}/auth/google`, { method: "POST", headers: headers(), body: JSON.stringify({ credential }) }).then(handle);
export const getMe = () =>
  fetch(`${BASE}/auth/me`, { headers: headers() }).then(handle);

// Resumes
export const getResumes = () => fetch(`${BASE}/resumes`, { headers: headers() }).then(handle);
export const getResume = (id) => fetch(`${BASE}/resumes/${id}`, { headers: headers() }).then(handle);
export const createResume = (title, data, template) =>
  fetch(`${BASE}/resumes`, { method: "POST", headers: headers(), body: JSON.stringify({ title, data, template }) }).then(handle);
export const autoSave = (id, data, title, template) =>
  fetch(`${BASE}/resumes/${id}/autosave`, { method: "PATCH", headers: headers(), body: JSON.stringify({ data, title, template }) }).then(handle);
export const saveVersion = (id, data, title, label) =>
  fetch(`${BASE}/resumes/${id}/versions`, { method: "POST", headers: headers(), body: JSON.stringify({ data, title, label }) }).then(handle);
export const getVersions = (id) => fetch(`${BASE}/resumes/${id}/versions`, { headers: headers() }).then(handle);
export const restoreVersion = (id, versionIndex) =>
  fetch(`${BASE}/resumes/${id}/versions/${versionIndex}/restore`, { method: "POST", headers: headers() }).then(handle);
export const deleteResume = (id) =>
  fetch(`${BASE}/resumes/${id}`, { method: "DELETE", headers: headers() }).then(handle);

// Share link
export const generateShareLink = (id) =>
  fetch(`${BASE}/resumes/${id}/share`, { method: "POST", headers: headers() }).then(handle);
export const disableShareLink = (id) =>
  fetch(`${BASE}/resumes/${id}/share`, { method: "DELETE", headers: headers() }).then(handle);

// Public resume
export const getPublicResume = (publicId) =>
  fetch(`${BASE}/r/${publicId}`).then(handle);

// Admin
export const getAdminStats = () => fetch(`${BASE}/admin/stats`, { headers: headers() }).then(handle);
export const getAdminResumes = () => fetch(`${BASE}/admin/resumes`, { headers: headers() }).then(handle);
export const getAdminUsers = () => fetch(`${BASE}/admin/users`, { headers: headers() }).then(handle);
export const toggleAdmin = (id, isAdmin) =>
  fetch(`${BASE}/admin/users/${id}/admin`, { method: "PATCH", headers: headers(), body: JSON.stringify({ isAdmin }) }).then(handle);
