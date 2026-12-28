import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../Models/Users.js";

export const getSessionCookieOptions = () => {
  const isProd = process.env.NODE_ENV === "production";
  const rawSameSite = (process.env.COOKIE_SAME_SITE || (isProd ? "none" : "lax")).toLowerCase();
  const sameSite = ["lax", "strict", "none"].includes(rawSameSite) ? rawSameSite : isProd ? "none" : "lax";
  const secure = sameSite === "none" ? true : isProd;

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: "/",
  };
};

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.session;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please log in to access this resource",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing from environment configuration");
      return res.status(500).json({
        success: false,
        message: "Authentication service is not configured",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (!decoded?.sub || !mongoose.isValidObjectId(decoded.sub)) {
      res.clearCookie("session", getSessionCookieOptions());
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session. Please log in again.",
      });
    }

    const user = await User.findById(decoded.sub)
      .select("_id name email")
      .lean();

    if (!user) {
      res.clearCookie("session", getSessionCookieOptions());
      return res.status(401).json({
        success: false,
        message: "User session is no longer valid. Please log in again.",
      });
    }

    req.user = user;
    req.userId = user._id.toString();

    return next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      res.clearCookie("session", getSessionCookieOptions());
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session. Please log in again.",
      });
    }

    return next(error);
  }
};

export const authenticateUser = protect;
