import mongoose from "mongoose";

const livingSchema = new mongoose.Schema({
  city: {
    type: String,
    required: true,
  },
  rent: {
    type: Number,
    required: true,
  },
  food: {
    type: Number,
    required: true,
  },
  utilities: {
    type: Number,
    required: true,
  },
  total: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Living = mongoose.model("Living", livingSchema);

export default Living;