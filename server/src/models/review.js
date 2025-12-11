import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, default: "" },
    source: { type: String, enum: ["google", "site"], default: "site" },
    visible: { type: Boolean, default: false },
    accommodation: { type: mongoose.Schema.Types.ObjectId, ref: "Accommodation", default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Review", reviewSchema);

