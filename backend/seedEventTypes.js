require("dotenv").config();
const mongoose = require("mongoose");
const EventCategory = require("./models/EventCategory");

const eventTypes = [
  "Wedding",
  "Engagement",
  "Anniversary",
  "Birthday Party",
  "Baby Shower",
  "Naming Ceremony",
  "Housewarming",
  "Corporate Event",
  "Conference",
  "Seminar",
  "Product Launch",
  "College Event",
  "School Event",
  "Festival Celebration",
  "Religious Ceremony",
  "Retirement Party",
  "Farewell Party",
  "Reunion",
  "Concert / Music Event",
  "Fashion Show",
  "Award Ceremony",
  "Sports Event",
  "Bachelor / Bachelorette Party",
  "Charity / Fundraiser",
  "Other"
];

const seedEventTypes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding...");

    for (const name of eventTypes) {
      const existing = await EventCategory.findOne({ name });

      if (!existing) {
        await EventCategory.create({ name });
        console.log(`Added: ${name}`);
      } else {
        console.log(`Already exists, skipped: ${name}`);
      }
    }

    console.log("Event types seeding complete!");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

seedEventTypes();