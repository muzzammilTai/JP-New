import mongoose from "mongoose";

const userModel = new mongoose.Schema({
  token: { type: String },
  session: { type: mongoose.Schema.Types.ObjectId, ref: "Session" },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: false },
  provider: { type: String, enum: ["local", "google", "facebook"], default: "local" },
  providerId: { type: String },
  avatar: { type: String },
  phone: { type: String },
  role: { type: String, enum: ["user", "admin", "employee", "owner"], default: "user" },
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Accommodation" }],
});

export default mongoose.model("User", userModel);