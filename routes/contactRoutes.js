const express = require("express");
const router  = express.Router();
const {
  submitContact, getContacts, updateContactStatus,
} = require("../controllers/contactController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// Public — anyone can submit
router.post("/", submitContact);

// Admin only
router.get("/",      protect, adminOnly, getContacts);
router.put("/:id",   protect, adminOnly, updateContactStatus);

module.exports = router;