import express from "express";
import { requireSignIn, isAdmin, optionalSignIn } from "../middlewares/auth.js";
import { askQuestion, listPublicQuestions, listAllQuestions, updateQuestion, deleteQuestion } from "../controller/question.js";

const router = express.Router();

// Public
router.get("/", listPublicQuestions);
router.post("/", optionalSignIn, askQuestion);

// Admin
router.get("/admin", requireSignIn, isAdmin, listAllQuestions);
router.patch("/:id", requireSignIn, isAdmin, updateQuestion);
router.delete("/:id", requireSignIn, isAdmin, deleteQuestion);

export default router;

