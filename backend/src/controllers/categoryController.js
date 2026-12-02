import mongoose from "mongoose";
import { z } from "zod";
import Category, { findCategoryByName, sortCategories, toPublicCategory } from "../models/Category.js";
import Quiz from "../models/Quiz.js";
import { escapeRegex, pageMeta, readPage } from "../utils/page.js";

const nameSchema = z.object({
  name: z
    .string({ required_error: "Please enter a type name.", invalid_type_error: "Please enter a type name." })
    .trim()
    .min(1, "Please enter a type name.")
    .max(40, "Type name must be 40 characters or fewer.")
    .transform((value) => value.replace(/\s+/g, " ")),
});

function firstIssue(error) {
  return error.issues[0]?.message ?? "Please check the form.";
}

function isDuplicateKey(error) {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

async function findCategory(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Category.findById(id);
}

export const listCategories = async (req, res) => {
  try {
    const { page, limit } = readPage(req);
    const keyword = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const filter = keyword ? { name: new RegExp(escapeRegex(keyword), "i") } : {};
    const categories = sortCategories(await Category.find(filter));
    const slice = categories.slice((page - 1) * limit, page * limit);
    return res.json({ categories: slice.map(toPublicCategory), ...pageMeta(categories.length, page, limit) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const createCategory = async (req, res) => {
  try {
    const parsed = nameSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ message: firstIssue(parsed.error) });
    }
    const existing = await findCategoryByName(parsed.data.name);
    if (existing) {
      return res.status(409).json({ message: "That type already exists." });
    }
    try {
      const category = await Category.create({
        name: parsed.data.name,
        builtIn: false,
        createdBy: req.user.id,
      });
      return res.status(201).json({ category: toPublicCategory(category) });
    } catch (error) {
      if (isDuplicateKey(error)) {
        return res.status(409).json({ message: "That type already exists." });
      }
      throw error;
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const category = await findCategory(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Type not found." });
    }
    if (req.user.role !== "admin" && category.builtIn) {
      return res.status(403).json({ message: "Built-in types cannot be changed." });
    }
    if (req.user.role !== "admin" && category.createdBy?.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own types." });
    }
    const parsed = nameSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ message: firstIssue(parsed.error) });
    }
    const taken = await findCategoryByName(parsed.data.name);
    if (taken && taken.id !== category.id) {
      return res.status(409).json({ message: "That type already exists." });
    }
    category.name = parsed.data.name;
    try {
      await category.save();
    } catch (error) {
      if (isDuplicateKey(error)) {
        return res.status(409).json({ message: "That type already exists." });
      }
      throw error;
    }
    return res.json({ category: toPublicCategory(category) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const category = await findCategory(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Type not found." });
    }
    if (req.user.role !== "admin" && category.builtIn) {
      return res.status(403).json({ message: "Built-in types cannot be deleted." });
    }
    if (req.user.role !== "admin" && category.createdBy?.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own types." });
    }
    const used = await Quiz.countDocuments({ category: category._id });
    if (used > 0) {
      return res.status(409).json({ message: "Delete the quizzes in this type first." });
    }
    await category.deleteOne();
    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Something went wrong." });
  }
};
