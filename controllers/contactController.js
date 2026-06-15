const Contact = require("../models/Contact");

// ── @POST /api/contact ── Submit contact form
const submitContact = async (req, res) => {
  try {
    const { name, email, phone, subject, message, propertyId } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email and message.",
      });
    }

    const contact = await Contact.create({
      name, email, phone, subject, message,
      property: propertyId || null,
    });

    res.status(201).json({
      success: true,
      message: "Message received! We'll get back to you within 24 hours.",
      contact,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @GET /api/contact ── Get all messages (admin only)
const getContacts = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip     = (Number(page) - 1) * Number(limit);
    const total    = await Contact.countDocuments(query);
    const contacts = await Contact.find(query)
      .populate("property", "title location")
      .sort("-createdAt")
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({ success: true, total, contacts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── @PUT /api/contact/:id ── Update message status (admin only)
const updateContactStatus = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!contact) {
      return res.status(404).json({ success: false, message: "Message not found." });
    }
    res.status(200).json({ success: true, contact });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { submitContact, getContacts, updateContactStatus };