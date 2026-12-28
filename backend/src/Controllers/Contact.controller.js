import mongoose from "mongoose";
import ContactMessage from "../Models/ContactMessage.js";

export async function submitContact(req, res, next) {
  try {
    const { name, email, subject, budget, message } = req.body;
    if (![name, email, subject, message].every((value) => typeof value === "string") || (budget !== undefined && typeof budget !== "string")) {
      return res.status(400).json({ success: false, message: "Please complete the required fields." });
    }
    await ContactMessage.create({ name, email, subject, budget, message });
    res.status(201).json({ success: true, message: "Your inquiry has been received." });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) return res.status(400).json({ success: false, message: "Please check your contact details and message." });
    next(error);
  }
}
export async function listContacts(_req, res, next) {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: messages });
  } catch (error) { next(error); }
}
export async function updateContact(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id) || !["new", "read", "replied", "archived"].includes(req.body.status)) {
      return res.status(400).json({ success: false, message: "Invalid message status." });
    }
    const message = await ContactMessage.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!message) return res.status(404).json({ success: false, message: "Message not found." });
    res.json({ success: true, data: message });
  } catch (error) { next(error); }
}

export async function deleteContact(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid message ID." });
    const message = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!message) return res.status(404).json({ success: false, message: "Message not found." });
    res.json({ success: true, message: "Message deleted." });
  } catch (error) { next(error); }
}
