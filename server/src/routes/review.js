import express from "express";
import { requireSignIn, isAdmin, optionalSignIn } from "../middlewares/auth.js";
import { listPublicReviews, createReview, listAllReviews, upsertReview, deleteReview, addReviewAdmin } from "../controller/review.js";

const router = express.Router();

// Public
router.get("/", listPublicReviews);
router.post("/", optionalSignIn, createReview);

// Admin
router.get("/admin", requireSignIn, isAdmin, listAllReviews);
router.post("/admin", requireSignIn, isAdmin, addReviewAdmin);
router.patch("/:id", requireSignIn, isAdmin, upsertReview);
router.delete("/:id", requireSignIn, isAdmin, deleteReview);

export default router;

