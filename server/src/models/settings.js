import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: "JP Farmstays & Villas" },

    // Colors
    // Gold & white luxury defaults
    primaryColor: { type: String, default: "#F5B92A" },
    secondaryColor: { type: String, default: "#2f2f2f" },
    accentColor: { type: String, default: "#FFFEFA" },
    // Accent highlights
    accentGreen: { type: String, default: "#16a34a" }, // emerald-600
    accentRed: { type: String, default: "#e11d48" },   // rose-600
    accentBlue: { type: String, default: "#0284c7" },  // sky-600
    textColor: { type: String, default: "#3f3f3f" },
    backgroundColor: { type: String, default: "#ffffff" },

    // Theme gradient (admin-controlled)
    gradientFrom: { type: String, default: "#FFFEFA" },
    gradientVia: { type: String, default: "#FFF3D6" },
    gradientTo: { type: String, default: "#FFFFFF" },

    // Typography
    headingFontFamily: { type: String, default: "Georgia, serif" },
    bodyFontFamily: { type: String, default: "Inter, system-ui, Avenir, Helvetica, Arial, sans-serif" },
    googleFontsUrl: { type: String, default: "" },

    // Other content
    heroImages: { type: [String], default: [] },
    // Curated gallery images (only these appear on Gallery page)
    galleryImages: { type: [String], default: [] },
    // Branding
    logo: { type: String, default: "" },
    favicon: { type: String, default: "" },
    bannerSlides: {
      type: [
        new mongoose.Schema(
          {
            url: { type: String, required: true },
            caption: { type: String, default: "" },
            public_id: { type: String, default: "" },
            order: { type: Number, default: 0 },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    bannerConfig: {
      autoplay: { type: Boolean, default: true },
      duration: { type: Number, default: 15000 },
      fadeDuration: { type: Number, default: 2000 },
    },
    bannerContent: {
      badgeText: { type: String, default: "25+ YEARS OF EXCELLENCE" },
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      primaryText: { type: String, default: "" },
      primaryLink: { type: String, default: "" },
      secondaryText: { type: String, default: "" },
      secondaryLink: { type: String, default: "" },
    },
    footerText: { type: String, default: "© JP Farmstays & Villas" },
    socialLinks: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      youtube: { type: String, default: "" },
      whatsapp: { type: String, default: "" },
    },

    // Contact information
    contact: {
      phone: { type: String, default: "" },
      email: { type: String, default: "" },
      address: { type: String, default: "" },
    },

    // CMS-configured navigation items
    navbarLinks: {
      type: [
        new mongoose.Schema(
          {
            label: { type: String, required: true },
            path: { type: String, required: true },
            external: { type: Boolean, default: false },
          },
          { _id: false }
        ),
      ],
      default: [],
    },

    // CMS-configured footer columns and links
    footerColumns: {
      type: [
        new mongoose.Schema(
          {
            title: { type: String, required: true },
            links: {
              type: [
                new mongoose.Schema(
                  {
                    label: { type: String, required: true },
                    href: { type: String, required: true },
                  },
                  { _id: false }
                ),
              ],
              default: [],
            },
          },
          { _id: false }
        ),
      ],
      default: [],
    },

    // Dream Vacations section (admin-configurable)
    dreamVacations: {
      badgeText: { type: String, default: "Categories" },
      title: { type: String, default: "Explore best properties with expert services." },
      description: { type: String, default: "Discover a diverse range of premium properties, from luxurious apartments to spacious villas, tailored to your needs" },
      buttonText: { type: String, default: "View properties" },
      buttonLink: { type: String, default: "/properties" },
      items: {
        type: [
          new mongoose.Schema(
            {
              categorySlug: { type: String, required: true },
              categoryName: { type: String, default: "" },
              imageUrl: { type: String, required: true },
              public_id: { type: String, default: "" },
              order: { type: Number, default: 0 },
            },
            { _id: false }
          ),
        ],
        default: [],
      },
    },

    // Weddings & Events section (admin-configurable)
    weddingsEvents: {
      title: { type: String, default: "Weddings & Events at JP Farm" },
      subtitle: { type: String, default: "Celebrate your special moments in nature’s lap with a touch of elegance." },
      description: { type: String, default: "Whether it's a wedding, engagement, corporate event, or party — our open-air venue with lush greenery and luxury cottages offers the perfect setting for unforgettable celebrations." },
      buttonText: { type: String, default: "PLAN YOUR EVENT" },
      buttonLink: { type: String, default: "/weddings-events" },
      images: {
        type: [
          new mongoose.Schema(
            {
              url: { type: String, required: true },
              public_id: { type: String, default: "" },
              order: { type: Number, default: 0 },
            },
            { _id: false }
          ),
        ],
        default: [],
      },
      features: {
        type: [
          new mongoose.Schema(
            {
              title: { type: String, default: "" },
              text: { type: String, default: "" },
              order: { type: Number, default: 0 },
            },
            { _id: false }
          ),
        ],
        default: [],
      },
    },

    // Media Player (admin-configurable)
    mediaPlayer: {
      autoplay: { type: Boolean, default: true },
      muted: { type: Boolean, default: true },
      loop: { type: Boolean, default: true },
      showControls: { type: Boolean, default: false },
      videos: {
        type: [
          new mongoose.Schema(
            {
              url: { type: String, required: true },
              public_id: { type: String, default: "" },
              title: { type: String, default: "" },
              order: { type: Number, default: 0 },
            },
            { _id: false }
          ),
        ],
        default: [],
      },
    },

    // Featured Stay selection
    featuredStaySlug: { type: String, default: "" },

    // FAQs (admin-configurable)
    faqs: {
      type: [
        new mongoose.Schema(
          {
            question: { type: String, required: true },
            answer: { type: String, default: "" },
            order: { type: Number, default: 0 },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Settings", settingsSchema);