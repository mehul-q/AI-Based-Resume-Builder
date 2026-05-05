const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Resume = require("../models/Resume");
const { protect } = require("../middleware/auth");

// Admin check middleware
const adminOnly = (req, res, next) => {
  if (!req.user.isAdmin) return res.status(403).json({ message: "Admin access required." });
  next();
};

router.use(protect, adminOnly);

// GET dashboard stats
router.get("/stats", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalResumes = await Resume.countDocuments();
    const recentSignups = await User.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select("name email provider createdAt");
    res.json({ totalUsers, totalResumes, recentSignups });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET all resumes list
router.get("/resumes", async (req, res) => {
  try {
    const resumes = await Resume.find()
      .populate("user", "name email")
      .select("title template createdAt updatedAt isPublic data.personal.name data.personal.title")
      .sort({ createdAt: -1 });
    res.json({ resumes });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET all users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Make user admin
router.patch("/users/:id/admin", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isAdmin: req.body.isAdmin }, { new: true }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ user });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
