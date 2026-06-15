const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Property title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    priceLabel: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["For Sale", "For Rent", "Sold", "Rented"],
      required: [true, "Status is required"],
      default: "For Sale",
    },
    type: {
      type: String,
      enum: ["house", "apartment", "penthouse", "commercial", "plot"],
      required: [true, "Property type is required"],
    },
    location: {
      address:  { type: String, required: true },
      city:     { type: String, required: true },
      state:    { type: String, default: "" },
      country:  { type: String, default: "USA" },
      zipCode:  { type: String, default: "" },
      coordinates: {
        lat: { type: Number, default: 0 },
        lng: { type: Number, default: 0 },
      },
    },
    features: {
      beds:  { type: Number, required: true, min: 0 },
      baths: { type: Number, required: true, min: 0 },
      area:  { type: Number, required: true, min: 0 }, // in sq ft
      garage:    { type: Number, default: 0 },
      floors:    { type: Number, default: 1 },
      yearBuilt: { type: Number, default: new Date().getFullYear() },
    },
    amenities: [
      {
        type: String,
        enum: [
          "Swimming Pool", "Gym", "Garden", "Parking",
          "Security", "Air Conditioning", "Elevator",
          "Balcony", "Fireplace", "Laundry",
        ],
      },
    ],
    images: [
      {
        url:       { type: String, required: true },
        publicId:  { type: String, default: "" }, // Cloudinary public ID
        isPrimary: { type: Boolean, default: false },
      },
    ],
    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isFeatured: { type: Boolean, default: false },
    isActive:   { type: Boolean, default: true  },
    views:      { type: Number,  default: 0     },
    savedBy: [
      { type: mongoose.Schema.Types.ObjectId, ref: "User" }
    ],
  },
  { timestamps: true }
);

// ── Index for search ──
propertySchema.index({ "location.city": "text", title: "text", description: "text" });
propertySchema.index({ status: 1, type: 1, price: 1 });

module.exports = mongoose.model("Property", propertySchema);