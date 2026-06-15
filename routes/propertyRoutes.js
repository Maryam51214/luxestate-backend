const express = require("express");
const router  = express.Router();
const {
  getProperties, getProperty,
  createProperty, updateProperty, deleteProperty,
  uploadImage, saveProperty,
} = require("../controllers/propertyController");
const { protect, agentOrAdmin } = require("../middleware/authMiddleware");

// Public routes
router.get("/",           getProperties);
router.get("/:id",        getProperty);

// Protected routes
router.post("/",             protect, agentOrAdmin, createProperty);
router.put("/:id",           protect, agentOrAdmin, updateProperty);
router.delete("/:id",        protect, agentOrAdmin, deleteProperty);
router.post("/upload-image", protect, agentOrAdmin, uploadImage);
router.put("/:id/save",      protect, saveProperty);

module.exports = router;