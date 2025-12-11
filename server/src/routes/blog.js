import express from "express";
import { requireSignIn, isAdmin, optionalSignIn } from "../middlewares/auth.js";
import { createBlogPost, listBlogPosts, getBlogPostBySlug, updateBlogPost, deleteBlogPost } from "../controller/blog.js";

const router = express.Router();

// Public
router.get("/", optionalSignIn, listBlogPosts);
router.get("/:slug", optionalSignIn, getBlogPostBySlug);

// Admin
router.post("/", requireSignIn, isAdmin, createBlogPost);
router.put("/:id", requireSignIn, isAdmin, updateBlogPost);
router.delete("/:id", requireSignIn, isAdmin, deleteBlogPost);

export default router;

