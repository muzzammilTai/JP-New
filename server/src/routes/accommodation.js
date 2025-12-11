import express from "express";
import {
  createAccommodationController,
  getAccommodationController,
  getAllAccommodationController,
  updateAccommodationController,
  deleteAccommodationController,
  relatedAccommodationController,
  accommodationFiltersController,
  popularAccommodationController,
  getAccommodationsByTypeController,
} from "../controller/accommodation.js";
import { requireSignIn, isAdmin } from "../middlewares/auth.js";

const router = express.Router();

// ========================================
// ADMIN ROUTES (Protected)
// ========================================
router.post("/create", requireSignIn, isAdmin, createAccommodationController);
router.put("/update/:id", requireSignIn, isAdmin, updateAccommodationController);
router.delete("/delete/:id", requireSignIn, isAdmin, deleteAccommodationController);

// ========================================
// PUBLIC ROUTES
// ========================================
router.get("/get-accommodation/:slug", getAccommodationController);
router.get("/get-all-accommodation", getAllAccommodationController);
router.get("/related/:aid/:cid", relatedAccommodationController);
router.post("/filters", accommodationFiltersController);
router.get("/popular", popularAccommodationController);
router.get("/type/:type", getAccommodationsByTypeController);

export default router;
