import mongoose from "mongoose";

// Validation function for image array
const validateImageCount = (images) => {
  return Array.isArray(images) && images.length >= 1;
};

// Accommodation schema
const accommodationSchema = new mongoose.Schema({
  // Basic Information
  title: { 
    type: String, 
    required: [true, "Title is required"],
    trim: true,
    maxlength: [100, "Title cannot exceed 100 characters"]
  },
  location: { 
    type: String, 
    required: [true, "Location is required"],
    trim: true
  },
  description: { 
    type: String, 
    required: [true, "Description is required"],
    maxlength: [2000, "Description cannot exceed 2000 characters"]
  },
  
  // Category Reference
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: [true, "Category is required"]
  },
  
  // Images (allow 1 or more)
  images: {
    type: [String],
    required: [true, "At least 1 image is required"],
    validate: {
      validator: validateImageCount,
      message: "You must provide at least 1 image"
    }
  },
  
  // Availability and Pricing
  isAvailable: { 
    type: Boolean, 
    default: true, 
    required: true 
  },
  guest: { 
    type: Number, 
    required: [true, "Guest capacity is required"],
    min: [1, "Guest capacity must be at least 1"],
  },
  price: { 
    type: Number, 
    required: [true, "Price is required"],
    min: [0, "Price cannot be negative"]
  },

  // Bedrooms/Bathrooms
  bedrooms: {
    type: Number,
    default: 1,
    min: [0, "Bedrooms cannot be negative"],
  },
  bathrooms: {
    type: Number,
    default: 1,
    min: [0, "Bathrooms cannot be negative"],
  },
  
  // Location Details
  nearArea: { 
    type: [new mongoose.Schema({ name: { type: String, required: true }, distance: { type: String, default: "" } }, { _id: false })],
    default: [],
  },
  // facilities removed (replaced by amenities)
  slug: { 
    type: String, 
    lowercase: true, 
    unique: true,
    required: true
  },

  // Accommodation Type
  accommodationType: { 
    type: String, 
    enum: {
      values: ['farmstay', 'homestay', 'villa', 'cottage', 'cabin'],
      message: "Accommodation type must be one of: farmstay, homestay, villa, cottage, cabin"
    },
    required: [true, "Accommodation type is required"]
  },
  
  // Policies
  houseRules: { 
    type: [String], 
    default: [] 
  },
  cancellationPolicy: { 
    type: String, 
    default: "",
    maxlength: [500, "Cancellation policy cannot exceed 500 characters"]
  },
  
  // Coordinates
  coordinates: {
    lat: { 
      type: Number, 
      default: 0,
      min: [-90, "Invalid latitude"],
      max: [90, "Invalid latitude"]
    },
    lng: { 
      type: Number, 
      default: 0,
      min: [-180, "Invalid longitude"],
      max: [180, "Invalid longitude"]
    }
  },
  
  // Host Information
  host: {
    name: { 
      type: String, 
      default: "",
      trim: true
    },
    avatar: { 
      type: String, 
      default: "" 
    },
    joinDate: { 
      type: String, 
      default: "" 
    },
    responseRate: { 
      type: String, 
      default: "" 
    },
    responseTime: { 
      type: String, 
      default: "" 
    },
    verified: { 
      type: Boolean, 
      default: false 
    },
    superhost: { 
      type: Boolean, 
      default: false 
    }
  },
  
  // Amenities
  amenities: {
    wifi: { type: Boolean, default: false },
    parking: { type: Boolean, default: false },
    kitchen: { type: Boolean, default: false },
    airConditioning: { type: Boolean, default: false },
    heating: { type: Boolean, default: false },
    tv: { type: Boolean, default: false },
    privateBathroom: { type: Boolean, default: false },
    breakfast: { type: Boolean, default: false },
    petsAllowed: { type: Boolean, default: false },
    smokingAllowed: { type: Boolean, default: false },
    swimmingPool: { type: Boolean, default: false },
    indoorTheater: { type: Boolean, default: false },
    gazebo: { type: Boolean, default: false },
    swing: { type: Boolean, default: false },
    partyPlot: { type: Boolean, default: false },
    kidsPlayArea: { type: Boolean, default: false },
    restaurant: { type: Boolean, default: false },
    barbecue: { type: Boolean, default: false },
    bonfire: { type: Boolean, default: false },
    karaoke: { type: Boolean, default: false },
    cottages: { type: Boolean, default: false },
    outdoorTheater: { type: Boolean, default: false },
    atvBikes: { type: Boolean, default: false }
  },
  
  // Ratings and Views
  ratings: {
    average: { 
      type: Number, 
      default: 0, 
      min: [0, "Rating cannot be negative"],
      max: [5, "Rating cannot exceed 5"]
    },
    count: { 
      type: Number, 
      default: 0,
      min: [0, "Rating count cannot be negative"]
    }
  },
  views: { 
    type: Number, 
    default: 0,
    min: [0, "View count cannot be negative"]
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full address
accommodationSchema.virtual('fullAddress').get(function() {
  const areas = Array.isArray(this.nearArea) ? this.nearArea.map((a) => (typeof a === 'string' ? a : a.name)).filter(Boolean) : [];
  return `${this.location}${areas.length ? ', ' + areas.join(', ') : ''}`;
});

// Indexes for better query performance (avoid duplicate slug index; `unique: true` already creates one)
accommodationSchema.index({ accommodationType: 1 });
accommodationSchema.index({ location: 1 });
accommodationSchema.index({ price: 1 });
accommodationSchema.index({ views: -1 });

export default mongoose.model("Accommodation", accommodationSchema);
