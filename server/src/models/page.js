import mongoose from "mongoose";

const blockSchema = new mongoose.Schema(
  {
    type: { type: String, required: true },
    props: { type: Object, default: {} },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const pageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    blocks: { type: [blockSchema], default: [] },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

export default mongoose.model("Page", pageSchema);