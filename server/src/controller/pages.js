import Page from "../models/page.js";
import slugify from "slugify";

export const createPage = async (req, res) => {
  try {
    const { title, slug, blocks = [], status = "draft", seo = {} } = req.body;
    if (!title) return res.status(400).json({ success: false, message: "Title is required" });
    const finalSlug = slug || slugify(title, { lower: true });
    const page = await Page.create({ title, slug: finalSlug, blocks, status, seo });
    res.status(201).json({ success: true, page });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
};

export const getPages = async (req, res) => {
  const pages = await Page.find({}).sort({ updatedAt: -1 });
  res.json({ success: true, pages });
};

export const getPageBySlug = async (req, res) => {
  const { slug } = req.params;
  const page = await Page.findOne({ slug });
  if (!page) return res.status(404).json({ success: false, message: "Page not found" });
  res.json({ success: true, page });
};

export const updatePage = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    if (updates.title && !updates.slug) {
      updates.slug = slugify(updates.title, { lower: true });
    }
    const page = await Page.findByIdAndUpdate(id, updates, { new: true });
    if (!page) return res.status(404).json({ success: false, message: "Page not found" });
    res.json({ success: true, page });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
};

export const deletePage = async (req, res) => {
  const { id } = req.params;
  await Page.findByIdAndDelete(id);
  res.json({ success: true });
};