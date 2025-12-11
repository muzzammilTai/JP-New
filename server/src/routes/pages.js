import express from "express";
import { requireSignIn, isAdmin } from "../middlewares/auth.js";
import { createPage, getPages, getPageBySlug, updatePage, deletePage } from "../controller/pages.js";

const router = express.Router();

// Public fetch
router.get("/", getPages);
router.get("/:slug", getPageBySlug);

// Admin actions
router.post("/", requireSignIn, isAdmin, createPage);
router.put("/:id", requireSignIn, isAdmin, updatePage);
router.delete("/:id", requireSignIn, isAdmin, deletePage);

export default router;