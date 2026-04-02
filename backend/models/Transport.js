import mongoose from "mongoose";

const transportSchema = new mongoose.Schema({
  city: {
    type: String,
    required: true,
  },
  distance: {
    type: Number,
    required: true,
  },
  mode: {
    type: String,
    required: true,
  },
  cost: {
    type: Number,
    required: true,
  },
  time: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Transport = mongoose.model("Transport", transportSchema);

export default Transport;