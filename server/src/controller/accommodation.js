import cloudinary from "../config/cloudinary.js";
import Accommodation from "../models/accommodation.js";
import slug from "slugify";

// Extract Cloudinary public_id from a secure URL
const getPublicIdFromUrl = (url) => {
  try {
    // Matches: /upload/(optional v123/)(folder1/folder2/name).ext
    const match = url.match(/\/upload\/(?:v\d+\/)??(.+)\.[^/.?#]+$/);
    return match?.[1] || null;
  } catch (_) {
    return null;
  }
};

// Validation helper
const validateRequiredFields = (fields) => {
  const missingFields = Object.entries(fields)
    .filter(([key, value]) => !value)
    .map(([key]) => key);
  
  if (missingFields.length > 0) {
    throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
  }
};

// Image validation helper
const validateImages = (images) => {
  if (!images || !Array.isArray(images) || images.length < 1) {
    throw new Error("Please upload at least 1 image");
  }
};

export const createAccommodationController = async (req, res) => {
  try {
    const {
      title,
      location,
      description,
      // facilities removed
      nearArea,
      bedrooms,
      bathrooms,
      category,
      guest,
      images,
      isAvailable,
      price,
      accommodationType,
      houseRules,
      cancellationPolicy,
      coordinates,
      host,
      amenities,
    } = req.body;

    // Validate required fields
    validateRequiredFields({
      title,
      description,
      // facilities removed
      nearArea,
      location,
      category,
      guest,
      price,
      accommodationType
    });

    // Validate images
    const cleanedImages = Array.isArray(images) ? images.filter(Boolean) : [];
    validateImages(cleanedImages);

    // Create accommodation data
    const accommodationData = {
      title,
      location,
      description,
      // facilities removed
      nearArea,
      category,
      guest,
      isAvailable,
      price,
      images: cleanedImages,
      slug: slug(title, { lower: true }),
      accommodationType,
      houseRules: houseRules || [],
      cancellationPolicy: cancellationPolicy || "",
      coordinates: coordinates || { lat: 0, lng: 0 },
      host: host || {},
      amenities: amenities || {},
      bedrooms: typeof bedrooms === 'number' ? bedrooms : undefined,
      bathrooms: typeof bathrooms === 'number' ? bathrooms : undefined,
    };

    const newAccommodation = new Accommodation(accommodationData);
    await newAccommodation.save();

    res.status(201).json({
      success: true,
      message: "Accommodation created successfully!",
      accommodation: newAccommodation
    });
  } catch (error) {
    console.error("❌ Create accommodation error:", error.message);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to create accommodation"
    });
  }
};

export const getAccommodationController = async (req, res) => {
  try {
    const { slug } = req.params;

    const accommodation = await Accommodation.findOne({ slug })
      .populate("category");
    
    if (!accommodation) {
      return res.status(404).json({
        success: false,
        message: "Accommodation not found"
      });
    }

    // Increment view count
    await Accommodation.findByIdAndUpdate(
      accommodation._id,
      { $inc: { views: 1 } },
      { new: false }
    );

    res.status(200).json({
      success: true,
      message: "Accommodation fetched successfully",
      accommodation
    });
  } catch (error) {
    console.error("❌ Get accommodation error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch accommodation"
    });
  }
};

export const getAllAccommodationController = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = 'createdAt', order = 'desc' } = req.query;
    
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { [sort]: order === 'desc' ? -1 : 1 },
      populate: 'category'
    };

    const accommodations = await Accommodation.find({})
      .populate("category")
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit);

    const total = await Accommodation.countDocuments({});

    res.status(200).json({
      success: true,
      message: "Accommodations fetched successfully",
      data: {
        accommodations,
        pagination: {
          currentPage: options.page,
          totalPages: Math.ceil(total / options.limit),
          totalItems: total,
          itemsPerPage: options.limit
        }
      }
    });
  } catch (error) {
    console.error("❌ Get all accommodations error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch accommodations"
    });
  }
};

export const updateAccommodationController = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      location,
      description,
      facilities,
      nearArea,
      category,
      guest,
      isAvailable,
      price,
      accommodationType,
      houseRules,
      cancellationPolicy,
      coordinates,
      host,
      amenities,
      images, // allow updating images via URL array as well
    } = req.body;
    const files = req.files?.images;

    const accommodation = await Accommodation.findById(id);
    if (!accommodation) return res.status(404).json({ message: "Accommodation not found." });

    if (
      !title &&
      !location &&
      !description &&
      // facilities removed
      !nearArea &&
      !guest &&
      isAvailable === undefined &&
      !price &&
      !accommodationType &&
      !files &&
      !(images && Array.isArray(images) && images.length)
    ) {
      return res.status(400).json({ message: "No fields provided to update." });
    }

    // Determine updated images
    let updatedImages = accommodation.images;

    // If files provided, upload to Cloudinary and (optionally) remove old images
    if (files) {
      const fileArray = Array.isArray(files) ? files : [files];
      // Remove old images from Cloudinary (best effort)
      await Promise.all(
        (accommodation.images || []).map((url) => {
          const publicId = getPublicIdFromUrl(url);
          return publicId ? cloudinary.uploader.destroy(publicId) : Promise.resolve();
        })
      );
      // Upload new images (any count >= 1)
      updatedImages = await Promise.all(
        fileArray.map((file) =>
          cloudinary.uploader.upload(file.tempFilePath).then((result) => result.secure_url)
        )
      );
    } else if (Array.isArray(images)) {
      // If image URLs are provided (even empty array), use them directly
      updatedImages = images.filter(Boolean);
    }

    const updatedAccommodation = await Accommodation.findByIdAndUpdate(
      id,
      {
        ...(title && { title }),
        ...(location && { location }),
        ...(description && { description }),
        // facilities removed
        ...(nearArea && { nearArea }),
        ...(category && { category }),
        ...(guest && { guest }),
        ...(isAvailable !== undefined && { isAvailable }),
        ...(price && { price }),
        ...(typeof bedrooms === 'number' && { bedrooms }),
        ...(typeof bathrooms === 'number' && { bathrooms }),
        ...(accommodationType && { accommodationType }),
        ...(houseRules && { houseRules }),
        ...(cancellationPolicy && { cancellationPolicy }),
        ...(coordinates && { coordinates }),
        ...(host && { host }),
        ...(amenities && { amenities }),
        ...(((files && updatedImages) || Array.isArray(images)) && { images: updatedImages }),
        ...(title && { slug: slug(title, { lower: true }) }),
      },
      { new: true }
    );

    res.status(200).json({ message: "Accommodation updated successfully!", accommodation: updatedAccommodation });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteAccommodationController = async (req, res) => {
  try {
    const { id } = req.params;
    const accommodation = await Accommodation.findById(id);
    if (!accommodation) {
      return res.status(404).send({ success: false, message: "Accommodation not found" });
    }

    // Best-effort cleanup of Cloudinary images
    const images = Array.isArray(accommodation.images) ? accommodation.images : [];
    await Promise.all(
      images.map((url) => {
        const publicId = getPublicIdFromUrl(url);
        return publicId ? cloudinary.uploader.destroy(publicId) : Promise.resolve();
      })
    );

    await Accommodation.findByIdAndDelete(id);
    res.status(200).send({ success: true, message: "Accommodation deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).send({ success: false, message: "Error while deleting accommodation", error });
  }
};

export const relatedAccommodationController = async (req, res) => {
  try {
    const { aid, cid } = req.params;
    const accommodations = await Accommodation.find({
      category: cid,
      _id: { $ne: aid },
    })
      .limit(3)
      .populate("category");
    res.status(200).send({ success: true, accommodations });
  } catch (error) {
    console.log(error);
    res.status(400).send({ success: false, message: "Error while getting related accommodations", error });
  }
};

export const accommodationFiltersController = async (req, res) => {
  try {
    const { 
      checked, 
      radio, 
      accommodationType, 
      amenities,
      minPrice,
      maxPrice,
      location,
      page = 1,
      limit = 10
    } = req.body;

    // Build filter query
    const filterQuery = {};

    // Guest capacity filter
    if (checked?.length) {
      filterQuery.guest = { $in: checked };
    }

    // Price range filter
    if (radio?.length === 2) {
      filterQuery.price = { $gte: radio[0], $lte: radio[1] };
    } else if (minPrice || maxPrice) {
      filterQuery.price = {};
      if (minPrice) filterQuery.price.$gte = minPrice;
      if (maxPrice) filterQuery.price.$lte = maxPrice;
    }

    // Accommodation type filter
    if (accommodationType) {
      filterQuery.accommodationType = accommodationType;
    }

    // Location filter (case-insensitive)
    if (location) {
      filterQuery.location = { $regex: location, $options: 'i' };
    }

    // Amenities filter
    if (amenities && Object.keys(amenities).length > 0) {
      Object.entries(amenities).forEach(([key, value]) => {
        if (value) {
          filterQuery[`amenities.${key}`] = true;
        }
      });
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query with pagination
    const accommodations = await Accommodation.find(filterQuery)
      .populate("category")
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Accommodation.countDocuments(filterQuery);

    res.status(200).json({
      success: true,
      message: "Filtered accommodations fetched successfully",
      data: {
        accommodations,
        filters: { checked, radio, accommodationType, amenities, minPrice, maxPrice, location },
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error("❌ Filter accommodations error:", error.message);
    res.status(400).json({
      success: false,
      message: "Failed to filter accommodations"
    });
  }
};

export const popularAccommodationController = async (req, res) => {
  try {
    const { limit = 5 } = req.query;

    const popularAccommodations = await Accommodation.find({})
      .sort({ views: -1, ratings: { average: -1 } })
      .limit(parseInt(limit))
      .populate("category");

    res.status(200).json({
      success: true,
      message: `Top ${limit} popular accommodations fetched successfully`,
      data: {
        accommodations: popularAccommodations,
        total: popularAccommodations.length
      }
    });
  } catch (error) {
    console.error("❌ Get popular accommodations error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch popular accommodations"
    });
  }
};

export const getAccommodationsByTypeController = async (req, res) => {
  try {
    const { type } = req.params;
    const accommodations = await Accommodation.find({ accommodationType: type }).populate("category");
    res.status(200).send({ success: true, message: `${type} accommodations fetched successfully`, accommodations });
  } catch (error) {
    console.error("Error fetching accommodations by type:", error);
    res.status(500).send({ success: false, message: "Error while fetching accommodations by type", error });
  }
};
