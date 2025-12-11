import Review from "../models/review.js";

export const listPublicReviews = async (req, res) => {
  try {
    const { accommodation } = req.query;
    const filter = { visible: true };
    if (accommodation) filter.accommodation = accommodation;
    const items = await Review.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, items });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const createReview = async (req, res) => {
  try {
    const { name, rating, comment, accommodation } = req.body || {};
    if (!name || !rating) return res.status(400).json({ success: false, message: "name and rating are required" });
    const created = await Review.create({ name, rating, comment: comment || "", source: "site", visible: true, accommodation: accommodation || null });
    res.status(201).json({ success: true, item: created });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

// Admin
export const listAllReviews = async (req, res) => {
  try {
    const items = await Review.find({}).sort({ createdAt: -1 }).populate("accommodation", "title slug").lean();
    res.json({ success: true, items });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const upsertReview = async (req, res) => {
  try {
    const { id } = req.params;
    const payload = req.body || {};
    const updated = await Review.findByIdAndUpdate(id, { $set: payload }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, item: updated });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const addReviewAdmin = async (req, res) => {
  try {
    const payload = req.body || {};
    const created = await Review.create(payload);
    res.status(201).json({ success: true, item: created });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    await Review.findByIdAndDelete(id);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

