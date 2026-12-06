const mongoose = require("mongoose");

const connectToDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Successfully connected to MongoDB via Mongoose!");
  } catch (error) {
    throw error;
  }
};

module.exports = { connectToDB };
