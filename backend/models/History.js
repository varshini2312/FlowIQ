import mongoose from "mongoose";

const historySchema = new mongoose.Schema({
  type: {
    type: String, // transport, living, investment, travel
    required: true,
  },
  data: {
    type: Object, // store any result
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const History = mongoose.model("History", historySchema);

export default History;