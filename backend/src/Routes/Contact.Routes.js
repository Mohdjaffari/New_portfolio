import { Router } from "express";
import rateLimit from "express-rate-limit";
import { submitContact, listContacts, updateContact, deleteContact } from "../Controllers/Contact.controller.js";
import { protect } from "../Middleware/AuthMiddleware.js";

const router = Router();
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many inquiries sent. Please wait a few minutes and try again." },
});

router.post("/", contactLimiter, submitContact);
router.get("/", protect, listContacts);
router.patch("/:id", protect, updateContact);
router.delete("/:id", protect, deleteContact);
export default router;
