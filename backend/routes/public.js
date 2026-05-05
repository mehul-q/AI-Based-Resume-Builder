const express = require("express");
const router = express.Router();
const Resume = require("../models/Resume");

// GET public resume by publicId — no auth required
router.get("/:publicId", async (req, res) => {
  try {
    const resume = await Resume.findOne({ publicId: req.params.publicId, isPublic: true })
      .select("title template data publicId");
    if (!resume) return res.status(404).json({ message: "Resume not found or link is disabled." });
    res.json({ resume });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
