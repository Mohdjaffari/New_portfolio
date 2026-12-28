import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";

import userRoutes from "./src/Routes/UserRouts.js";
import projectRoutes from "./src/Routes/Project.Routes.js";
import projectCategoryRoutes from "./src/Routes/ProjectCategory.Routes.js";
import profileRoutes from "./src/Routes/Profile.Routes.js";
import blogRoutes from "./src/Routes/Blog.Routes.js";
import dashboardRoutes from "./src/Routes/Dashboard.Routes.js";
import contactRoutes from "./src/Routes/Contact.Routes.js";
import certificateRoutes from "./src/Routes/Certificate.Routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Trust first reverse proxy (Render, Railway, Nginx, etc.) so rate limiting
// and secure cookies work accurately in production.
app.set("trust proxy", 1);

// Resolve paths relative to this file.
const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);
const uploadsDirectory = path.join(currentDirectory, "uploads");

// 1. Security headers and CORS MUST be registered before API routes.
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// 2. Global middleware.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 3. Serve uploaded project images.
app.use("/uploads", express.static(uploadsDirectory));

// 4. API routes.
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/project-categories", projectCategoryRoutes);
app.use("/api/v1", profileRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/certificates", certificateRoutes);

// 5. Health checks.
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Portfolio API is running",
  });
});

app.get("/api/health", (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    status: dbReady ? "ok" : "degraded",
    uptime: Math.floor(process.uptime()),
  });
});

// 6. API 404 handler.
app.use("/api", (_req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// 7. Global error handler.
app.use((err, _req, res, _next) => {
  const status = err.statusCode || err.status || 500;
  if (status >= 500) {
    console.error("Unhandled server error:", err.message);
  }
  res.status(status).json({
    success: false,
    message:
      status >= 500 && process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message || "Internal server error",
  });
});

// 6. Start the server after MongoDB connects.
async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from .env");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from .env");
    }

    const connection = await mongoose.connect(
      process.env.MONGODB_URI,
      { retryWrites: false }
    );

    console.log(
      `MongoDB connected: ${connection.connection.host}`
    );

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();

export default app;
