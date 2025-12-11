import BlogPost from "../models/blogPost.js";
import slugify from "slugify";

export const createBlogPost = async (req, res) => {
  try {
    const { title, slug, excerpt = "", content = "", coverImageUrl = "", tags = [], status = "draft", seo = {} } = req.body;

    if (!title) return res.status(400).json({ success: false, message: "Title is required" });

    const finalSlug = slug || slugify(title, { lower: true, strict: true });
    const exists = await BlogPost.findOne({ slug: finalSlug });
    if (exists) return res.status(400).json({ success: false, message: "Slug already exists" });

    const post = await BlogPost.create({
      title,
      slug: finalSlug,
      excerpt,
      content,
      coverImageUrl,
      tags,
      status,
      seo,
      author: req.user?._id,
      publishedAt: status === "published" ? new Date() : undefined,
    });

    res.status(201).json({ success: true, post });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
};

export const listBlogPosts = async (req, res) => {
  const filter = {};
  if (!req.user || req.user.role !== "admin") {
    filter.status = "published";
  }
  const posts = await BlogPost.find(filter).sort({ publishedAt: -1, createdAt: -1 });
  res.json({ success: true, posts });
};

export const getBlogPostBySlug = async (req, res) => {
  const { slug } = req.params;
  const filter = { slug };
  if (!req.user || req.user.role !== "admin") {
    filter.status = "published";
  }
  const post = await BlogPost.findOne(filter).populate("author", "name email");
  if (!post) return res.status(404).json({ success: false, message: "Post not found" });
  res.json({ success: true, post });
};

export const updateBlogPost = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    if (updates.title && !updates.slug) {
      updates.slug = slugify(updates.title, { lower: true, strict: true });
    }
    if (updates.status === "published") {
      updates.publishedAt = updates.publishedAt || new Date();
    }
    const post = await BlogPost.findByIdAndUpdate(id, updates, { new: true });
    if (!post) return res.status(404).json({ success: false, message: "Post not found" });
    res.json({ success: true, post });
  } catch (e) {
    res.status(400).json({ success: false, message: e.message });
  }
};

export const deleteBlogPost = async (req, res) => {
  const { id } = req.params;
  await BlogPost.findByIdAndDelete(id);
  res.json({ success: true });
};

