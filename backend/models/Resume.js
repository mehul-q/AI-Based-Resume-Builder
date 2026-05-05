const mongoose = require("mongoose");
const crypto = require("crypto");

const experienceSchema = new mongoose.Schema({ company: String, role: String, duration: String, bullets: String });
const educationSchema = new mongoose.Schema({ institution: String, degree: String, year: String });

const resumeDataSchema = new mongoose.Schema({
  personal: { name: String, title: String, email: String, phone: String, location: String, linkedin: String, summary: String },
  experience: [experienceSchema],
  education: [educationSchema],
  skills: [String],
  jobDescription: String,
});

const versionSchema = new mongoose.Schema({
  data: resumeDataSchema,
  savedAt: { type: Date, default: Date.now },
  label: { type: String, default: "" },
});

const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, default: "Untitled Resume" },
  template: { type: String, enum: ["classic", "modern"], default: "classic" },
  data: resumeDataSchema,
  versions: { type: [versionSchema], default: [] },
  lastAutoSaved: { type: Date, default: null },
  isPublic: { type: Boolean, default: false },
  publicId: { type: String, unique: true, sparse: true },
}, { timestamps: true });

resumeSchema.methods.generatePublicId = function () {
  this.publicId = crypto.randomBytes(6).toString("hex");
  this.isPublic = true;
};

resumeSchema.methods.addVersion = function (label = "") {
  this.versions.push({ data: this.data, label, savedAt: new Date() });
  if (this.versions.length > 20) this.versions = this.versions.slice(-20);
};

module.exports = mongoose.model("Resume", resumeSchema);
