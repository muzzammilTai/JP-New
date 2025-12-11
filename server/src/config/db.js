import mongoose from "mongoose";

export const connectToDB = async () => {
    // Use provided env or fall back to the original Atlas URI
    const uri = process.env.MONGODB_URI || "mongodb+srv://officialjpdevelopers:Officia1JP_Devel0pers@cluster0.zljv7kb.mongodb.net/jp_farm";

    try {
        await mongoose.connect(uri);
        console.log("✅ MongoDB connected successfully");
    } catch (error) {
        console.error("❌ Error connecting to MongoDB:", error.message);
        process.exit(1);
    }

    mongoose.connection.on("error", (error) => {
        console.error("❌ MongoDB connection error:", error.message);
    });
};