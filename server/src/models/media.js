import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    public_id: { type: String, required: true, unique: true },
    resource_type: { type: String, enum: ["image", "video", "raw", "auto"], default: "image" },
    format: { type: String },
    bytes: { type: Number },
    width: { type: Number },
    height: { type: Number },
    original_filename: { type: String },
    title: { type: String, default: "" },
    alt: { type: String, default: "" },
    tags: { type: [String], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Media", mediaSchema);