import mongoose from "mongoose";
import dotenv from "dotenv";
import userModel from "./models/user.js";

dotenv.config({ path: "../.env" });
 // Loads environment variables from .env

const MONGO_URI = process.env.MONGODB_URI;

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function updateRole() {
  try {
    const result = await userModel.updateOne(
      { email: "officialjpdevelopers@gmail.com" },
      { $set: { role: 1 } } // or use role: 1 depending on your logic
    );

    console.log("✅ Update result:", result);
  } catch (error) {
    console.error("❌ Error updating role:", error);
  } finally {
    mongoose.disconnect();
  }
}

updateRole();
