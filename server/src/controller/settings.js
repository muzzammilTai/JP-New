import SiteSettings from "../models/siteSettings.js";

// Get current settings
export const getSettings = async (req, res) => {
  try {
    const settings = await SiteSettings.getSettings();
    res.status(200).json({ success: true, settings });
  } catch (error) {
    console.error("Get settings error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch settings" });
  }
};

// Update settings
export const updateSettings = async (req, res) => {
  try {
    const updates = req.body;
    // Prevent updating _id or internal fields if passed
    delete updates._id;
    delete updates.createdAt;
    delete updates.updatedAt;

    const settings = await SiteSettings.findOneAndUpdate(
      {},
      { ...updates, updatedBy: req.user._id },
      { new: true, upsert: true } // Upsert ensures it creates if somehow missing
    );

    res.status(200).json({ success: true, message: "Settings updated successfully", settings });
  } catch (error) {
    console.error("Update settings error:", error);
    res.status(500).json({ success: false, message: "Failed to update settings" });
  }
};