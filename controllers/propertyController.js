const Property  = require("../models/Property");
const cloudinary = require("cloudinary").v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ── @GET /api/properties ── Get all with filters
const getProperties = async (req, res) => {
  try {
    const {
      status, type, minPrice, maxPrice,
      beds, baths, city, search,
      featured, page = 1, limit = 9,
      sort = "-createdAt",
    } = req.query;

    const query = { isActive: true };

    if (status)   query.status      = status;
    if (type)     query.type        = type;
    if (city)     query["location.city"] = new RegExp(city, "i");
    if (featured) query.isFeatured  = true;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (beds)  query["features.beds"]  = { $gte: Number(beds)  };
    if (baths) query["features.baths"] = { $gte: Number(baths) };
    if (search) {
      query.$or = [
        { title:            new RegExp(search, "i") },
        { "location.city":  new RegExp(search, "i") },
        { "location.address": new RegExp(search, "i") },
      ];
    }

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Property.countDocuments(query);

    const properties = await Property.find(query)
      .populate("agent", "name email phone avatar")
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      total,
      page:       Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      properties,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @GET /api/properties/:id ── Get single property
const getProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate("agent", "name email phone avatar role");

    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found." });
    }

    // Increment views
    property.views += 1;
    await property.save();

    res.status(200).json({ success: true, property });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @POST /api/properties ── Create property
const createProperty = async (req, res) => {
  try {
    const {
      title, description, price, priceLabel,
      status, type, location, features,
      amenities, images, isFeatured,
    } = req.body;

    const property = await Property.create({
      title, description, price, priceLabel,
      status, type, location, features,
      amenities: amenities || [],
      images:    images    || [],
      isFeatured: isFeatured || false,
      agent: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Property listed successfully!",
      property,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @PUT /api/properties/:id ── Update property
const updateProperty = async (req, res) => {
  try {
    let property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found." });
    }

    // Only agent who created it or admin can update
    if (property.agent.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized." });
    }

    property = await Property.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, message: "Property updated!", property });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @DELETE /api/properties/:id ── Delete property
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found." });
    }

    if (property.agent.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized." });
    }

    await property.deleteOne();
    res.status(200).json({ success: true, message: "Property deleted." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @POST /api/properties/upload-image ── Upload image to Cloudinary
const uploadImage = async (req, res) => {
  try {
    if (!req.body.image) {
      return res.status(400).json({ success: false, message: "No image provided." });
    }

    const result = await cloudinary.uploader.upload(req.body.image, {
      folder: "luxestate/properties",
      width:  1200,
      crop:   "limit",
      quality: "auto",
    });

    res.status(200).json({
      success:  true,
      url:      result.secure_url,
      publicId: result.public_id,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @PUT /api/properties/:id/save ── Save / unsave property
const saveProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({ success: false, message: "Property not found." });
    }

    const userId   = req.user._id.toString();
    const isSaved  = property.savedBy.map(String).includes(userId);

    if (isSaved) {
      property.savedBy = property.savedBy.filter((id) => id.toString() !== userId);
    } else {
      property.savedBy.push(req.user._id);
    }

    await property.save();

    res.status(200).json({
      success: true,
      message: isSaved ? "Removed from saved." : "Property saved!",
      saved:   !isSaved,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  uploadImage,
  saveProperty,
};