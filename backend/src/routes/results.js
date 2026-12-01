import express from "express";
import { listResults, getResult, createResult } from "../controllers/resultController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, listResults);
router.get("/:id", protect, getResult);
router.post("/", protect, createResult);

export default router;
