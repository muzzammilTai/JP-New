import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, default: "" },
    question: { type: String, required: true },
    answer: { type: String, default: "" },
    answered: { type: Boolean, default: false },
    visible: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Question", questionSchema);

