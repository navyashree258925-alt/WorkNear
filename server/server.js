const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./config/db");
const ensureAdminUser = require("./config/ensureAdmin");

dotenv.config();

const app = express();

// Connect to MongoDB and ensure default admin exists
connectDB().then(() => {
  ensureAdminUser();
});

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "http://localhost:5175",
      "https://work-near-wheat.vercel.app",
    ],
    credentials: true,
  }),
);

app.use(express.json());

// API Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/jobs", require("./routes/jobRoutes"));
app.use("/api/applications", require("./routes/applicationRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to WorkNear API",
    status: "Backend is running successfully",
  });
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "API route not found",
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`WorkNear server running on port ${PORT}`);
});
