import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
} from "../Controllers/UserController.js";
import { protect } from "../Middleware/AuthMiddleware.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many sign-in attempts. Please wait a few minutes and try again.",
  },
});

const requireRegistrationEnabled = (_req, res, next) => {
  const isProd = process.env.NODE_ENV === "production";
  if (isProd && process.env.ALLOW_REGISTRATION !== "true") {
    return res.status(403).json({
      success: false,
      message: "Registration is disabled in production.",
    });
  }
  return next();
};

// POST /api/users/Register (disabled in production unless ALLOW_REGISTRATION=true)
router.post("/Register", requireRegistrationEnabled, registerUser);
router.post("/login", loginLimiter, loginUser);
router.post("/logout", logoutUser);
router.get("/me", protect, getCurrentUser);

export default router;
