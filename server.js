const express    = require("express");
const cors       = require("cors");
const dotenv     = require("dotenv");
const path       = require("path");

// Load environment variables
dotenv.config();

// Import Routes
const authRoutes     = require("./routes/authRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const contactRoutes  = require("./routes/contactRoutes");

// Import DB connection
const connectDB = require("./config/db");


// Initialize Express
const app = express();

// ── Connect to MongoDB ──
connectDB();

// ── Middlewares ──
// app.use(cors({
//   origin: process.env.CLIENT_URL || "http://localhost:5000",
//   credentials: true,
// }));
app.use(cors({
  origin: ["http://localhost:3000", "http://127.0.0.1:3000"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Serve uploaded files statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ── Routes ──
app.use("/api/auth",       authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/contact",    contactRoutes);

// ── Health Check ──
app.get("/", (req, res) => {
  res.json({
    message: "✅ LuxEstate API is running!",
    version: "1.0.0",
    endpoints: {
      auth:       "/api/auth",
      properties: "/api/properties",
      contact:    "/api/contact",
    },
  });
});

// ── 404 Handler ──
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ── Global Error Handler ──
app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

// ── Start Server ──
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});