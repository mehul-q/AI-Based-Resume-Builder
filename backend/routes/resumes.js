const express = require("express");
const router = express.Router();
const Resume = require("../models/Resume");
const { protect } = require("../middleware/auth");

router.use(protect);

// GET all resumes for user (dashboard)
router.get("/", async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user._id })
      .select("title template createdAt updatedAt lastAutoSaved isPublic publicId data.personal.name data.personal.title")
      .sort({ updatedAt: -1 });
    res.json({ resumes });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET single resume
router.get("/:id", async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) return res.status(404).json({ message: "Resume not found." });
    res.json({ resume });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// CREATE new resume
router.post("/", async (req, res) => {
  try {
    const { title, data, template } = req.body;
    const resume = await Resume.create({ user: req.user._id, title: title || "Untitled Resume", data: data || {}, template: template || "classic" });
    res.status(201).json({ resume });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// AUTO-SAVE
router.patch("/:id/autosave", async (req, res) => {
  try {
    const { data, title, template } = req.body;
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) return res.status(404).json({ message: "Resume not found." });
    if (data) resume.data = data;
    if (title) resume.title = title;
    if (template) resume.template = template;
    resume.lastAutoSaved = new Date();
    await resume.save();
    res.json({ message: "Auto-saved.", lastAutoSaved: resume.lastAutoSaved });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// SAVE VERSION
router.post("/:id/versions", async (req, res) => {
  try {
    const { data, title, label } = req.body;
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) return res.status(404).json({ message: "Resume not found." });
    if (data) resume.data = data;
    if (title) resume.title = title;
    resume.addVersion(label || `Version ${resume.versions.length + 1}`);
    await resume.save();
    res.json({ message: "Version saved.", versionsCount: resume.versions.length });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET version history
router.get("/:id/versions", async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id }).select("versions");
    if (!resume) return res.status(404).json({ message: "Resume not found." });
    const list = resume.versions.map((v, i) => ({ index: i, label: v.label, savedAt: v.savedAt }));
    res.json({ versions: list.reverse() });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// RESTORE version
router.post("/:id/versions/:versionIndex/restore", async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) return res.status(404).json({ message: "Resume not found." });
    const idx = parseInt(req.params.versionIndex);
    const version = resume.versions[idx];
    if (!version) return res.status(404).json({ message: "Version not found." });
    resume.addVersion("Before restore");
    resume.data = version.data;
    await resume.save();
    res.json({ message: "Version restored.", resume });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GENERATE public share link
router.post("/:id/share", async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) return res.status(404).json({ message: "Resume not found." });
    if (!resume.publicId) resume.generatePublicId();
    else resume.isPublic = true;
    await resume.save();
    res.json({ publicId: resume.publicId, message: "Share link generated." });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DISABLE public link
router.delete("/:id/share", async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) return res.status(404).json({ message: "Resume not found." });
    resume.isPublic = false;
    await resume.save();
    res.json({ message: "Share link disabled." });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE resume
router.delete("/:id", async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!resume) return res.status(404).json({ message: "Resume not found." });
    res.json({ message: "Resume deleted." });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
