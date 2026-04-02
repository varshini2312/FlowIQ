import mongoose from "mongoose";

const connectDB = async () => {
  try {
    console.log("Connecting to DB...");

    await mongoose.connect(
      "mongodb+srv://varshinichokkalla_db_user:aj10FBUGjF5lEN6C@cluster0.da0gwga.mongodb.net/flowiq?retryWrites=true&w=majority"
    );

    console.log("MongoDB Connected");
  } catch (error) {
    console.error("Database connection error:", error.message);

    // ❌ REMOVE THIS (very important)
    // process.exit(1);
  }
};

export default connectDB;