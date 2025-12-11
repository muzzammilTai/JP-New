import express from "express";
import { requireSignIn, isAdmin } from "../middlewares/auth.js";
import { uploadMedia, deleteMedia, listMedia, updateMedia, listMediaPublic } from "../controller/media.js";

const router = express.Router();

// Public list
router.get("/public", listMediaPublic);

// Admin management
router.get("/", requireSignIn, isAdmin, listMedia);
router.post("/upload", requireSignIn, isAdmin, uploadMedia);
router.put("/:id", requireSignIn, isAdmin, updateMedia);
router.delete("/delete", requireSignIn, isAdmin, deleteMedia);

export default router;