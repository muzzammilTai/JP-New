import cloudinary from "../config/cloudinary.js";
import Media from "../models/media.js";

export const uploadMedia = async (req, res) => {
  try {
    const file = req.files?.file;
    const url = req.body?.url;

    if (!file && !url) {
      return res.status(400).json({ success: false, message: "Provide a file or a URL" });
    }

    let result;
    if (file) {
      result = await cloudinary.uploader.upload(file.tempFilePath, {
        folder: "farmstay-booking/uploads",
        resource_type: "image",
      });
    } else {
      result = await cloudinary.uploader.upload(url, {
        folder: "farmstay-booking/uploads",
        resource_type: "image",
      });
    }

    const media = await Media.create({
      url: result.secure_url,
      public_id: result.public_id,
      resource_type: result.resource_type,
      format: result.format,
      bytes: result.bytes,
      width: result.width,
      height: result.height,
      original_filename: result.original_filename,
      createdBy: req.user?._id || null,
    });

    res.json({ success: true, asset: media });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const listMedia = async (req, res) => {
  try {
    const { page = 1, limit = 50, resource_type, q } = req.query;
    const filter = {};
    if (resource_type) filter.resource_type = resource_type;
    if (q) {
      filter.$or = [
        { public_id: new RegExp(q, "i") },
        { title: new RegExp(q, "i") },
        { tags: { $in: [new RegExp(q, "i")] } },
      ];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Media.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Media.countDocuments(filter),
    ]);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const listMediaPublic = async (req, res) => {
  try {
    const { page = 1, limit = 50, resource_type = "image" } = req.query;
    const filter = { resource_type };
    const skip = (Number(page) - 1) * Number(limit);
    const items = await Media.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .select("url public_id title alt tags resource_type createdAt");
    const total = await Media.countDocuments(filter);
    res.json({ success: true, items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const updateMedia = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, alt, tags } = req.body;
    const updated = await Media.findByIdAndUpdate(
      id,
      { $set: { title: title ?? "", alt: alt ?? "", tags: Array.isArray(tags) ? tags : [] } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, item: updated });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const deleteMedia = async (req, res) => {
  try {
    const { public_id } = req.body;
    if (!public_id) return res.status(400).json({ success: false, message: "public_id required" });

    await cloudinary.uploader.destroy(public_id);
    await Media.findOneAndDelete({ public_id });

    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};