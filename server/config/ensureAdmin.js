const User = require("../models/User");

async function ensureAdminUser() {
  try {
    const email = (process.env.ADMIN_EMAIL || "navyabindu06@gmail.com")
      .toLowerCase()
      .trim();
    const password = process.env.ADMIN_PASSWORD || "Navya@123";

    // Remove the previous placeholder admin if it exists and differs from the configured email
    if (email !== "admin@worknear.com") {
      await User.deleteOne({ email: "admin@worknear.com", role: "admin" });
    }

    const existing = await User.findOne({ email });
    if (!existing) {
      await User.create({
        name: "Navya",
        email,
        password,
        role: "admin",
        phone: "0000000000",
        area: "WorkNear HQ",
      });
      console.log(`Admin account ready: ${email}`);
      return;
    }

    const matches = await existing.comparePassword(password);
    if (existing.role !== "admin" || !matches) {
      existing.role = "admin";
      if (!existing.name) existing.name = "Navya";
      existing.password = password;
      await existing.save();
    }

    console.log(`Admin account ready: ${email}`);
  } catch (error) {
    console.error("Failed to ensure admin account:", error.message);
  }
}

module.exports = ensureAdminUser;
