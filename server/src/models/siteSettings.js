import mongoose from "mongoose";

const siteSettingsSchema = new mongoose.Schema({
    siteTitle: {
        type: String,
        default: "JP Farmstays & Villas"
    },
    logoUrl: {
        type: String,
        default: ""
    },
    faviconUrl: {
        type: String,
        default: ""
    },
    footerText: {
        type: String,
        default: "© 2024 JP Farmstays. All rights reserved."
    },
    contactEmail: {
        type: String,
        default: "info@jpfarmstays.com"
    },
    contactPhone: {
        type: String,
        default: "+91 98765 43210"
    },
    address: {
        type: String,
        default: "123 Farm Road, Countryside, India"
    },
    socialLinks: {
        facebook: { type: String, default: "" },
        instagram: { type: String, default: "" },
        twitter: { type: String, default: "" },
        youtube: { type: String, default: "" }
    },
    metaDescription: {
        type: String,
        default: "Luxury farmstays and villas for your perfect getaway."
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    }
}, { timestamps: true });

// Ensure only one document exists
siteSettingsSchema.statics.getSettings = async function () {
    const settings = await this.findOne();
    if (settings) return settings;
    return await this.create({});
};

const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);
export default SiteSettings;
