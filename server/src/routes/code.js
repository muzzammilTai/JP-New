import express from "express";
import { requireSignIn, isAdmin } from "../middlewares/auth.js";
import { listDir, readFile, writeFile, renamePath, deletePath, mkdir } from "../controller/code.js";

const router = express.Router();

router.use(requireSignIn, isAdmin);

router.get("/list", listDir);
router.get("/read", readFile);
router.post("/write", writeFile);
router.post("/mkdir", mkdir);
router.post("/rename", renamePath);
router.delete("/delete", deletePath);

export default router;