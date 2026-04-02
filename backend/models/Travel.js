import mongoose from "mongoose";

const travelSchema = new mongoose.Schema({
  fromCity: {
    type: String,
    required: true,
  },
  toCity: {
    type: String,
    required: true,
  },
  budget: {
    type: Number,
    required: true,
  },
  days: {
    type: Number,
    required: true,
  },
  estimatedCost: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Travel = mongoose.model("Travel", travelSchema);

export default Travel;