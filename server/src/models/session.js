import mongoose from "mongoose";

const session = new mongoose.Schema({
  email: { type: String, required: true },
  token: { type: String, required: true },
});

export default mongoose.model("Session", session);