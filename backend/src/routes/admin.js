import { Router } from "express";
import { protect, requireAdmin } from "../middleware/auth.js";
import { adminStats, createUser, deleteUser, getUser, listUsers, setUserActive } from "../controllers/adminController.js";
import { createCategory, deleteCategory, listCategories, updateCategory } from "../controllers/categoryController.js";
import { deleteQuiz, listQuizzesForAdmin, updateQuiz } from "../controllers/quizController.js";

const router = Router();

router.use(protect, requireAdmin);

router.get("/stats", adminStats);
router.get("/users", listUsers);
router.get("/users/:id", getUser);
router.post("/users", createUser);
router.patch("/users/:id", setUserActive);
router.delete("/users/:id", deleteUser);

router.get("/quizzes", listQuizzesForAdmin);
router.patch("/quizzes/:id", updateQuiz);
router.delete("/quizzes/:id", deleteQuiz);

router.get("/categories", listCategories);
router.post("/categories", createCategory);
router.patch("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

export default router;
