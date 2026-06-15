const mongoose = require("mongoose");
const dotenv   = require("dotenv");
dotenv.config();

const Property = require("./models/Property");
const User     = require("./models/User");

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected...");

  // Create a test agent first
  const agent = await User.create({
    name: "Admin Agent",
    email: "agent@luxestate.com",
    password: "123456",
    role: "agent",
  });

  // Create sample properties
  await Property.insertMany([
    {
      title: "Modern Luxury Villa",
      description: "Beautiful luxury villa with pool and garden.",
      price: 450000,
      priceLabel: "$450,000",
      status: "For Sale",
      type: "house",
      location: { address: "123 Luxury Lane", city: "Beverly Hills", state: "CA" },
      features: { beds: 4, baths: 3, area: 3200 },
      images: [{ url: "https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg", isPrimary: true }],
      isFeatured: true,
      agent: agent._id,
    },
    {
      title: "Downtown Penthouse",
      description: "Stunning penthouse with city views.",
      price: 3500,
      priceLabel: "$3,500/mo",
      status: "For Rent",
      type: "penthouse",
      location: { address: "456 Sky High Ave", city: "Manhattan", state: "NY" },
      features: { beds: 3, baths: 2, area: 2100 },
      images: [{ url: "https://images.pexels.com/photos/1974596/pexels-photo-1974596.jpeg", isPrimary: true }],
      isFeatured: false,
      agent: agent._id,
    },
  ]);

  console.log("✅ Seed data added!");
  process.exit();
};

seed().catch(console.error);