import { Router } from "express";
import {
  createCertificate,
  deleteCertificate,
  listCertificates,
  listPublishedCertificates,
  updateCertificate,
} from "../Controllers/Certificate.controller.js";
import { receiveCertificateImage } from "../Services/certificateImageUpload.js";
import { protect } from "../Middleware/AuthMiddleware.js";

const router = Router();

router.get("/published", listPublishedCertificates);
router.get("/", protect, listCertificates);
router.post("/", protect, receiveCertificateImage, createCertificate);
router.put("/:id", protect, receiveCertificateImage, updateCertificate);
router.delete("/:id", protect, deleteCertificate);

export default router;

