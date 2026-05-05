// Run this once to make yourself admin:
// node makeAdmin.js your@email.com

require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");

const email = process.argv[2];
if (!email) { console.log("Usage: node makeAdmin.js your@email.com"); process.exit(1); }

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const user = await User.findOneAndUpdate({ email }, { isAdmin: true }, { new: true });
  if (!user) { console.log("❌ User not found:", email); }
  else { console.log(`✅ ${user.name} (${user.email}) is now an admin!`); }
  process.exit(0);
}).catch(err => { console.error("DB Error:", err.message); process.exit(1); });
