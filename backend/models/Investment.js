import mongoose from "mongoose";

const investmentSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
  },
  duration: {
    type: Number,
    required: true,
  },
  riskLevel: {
    type: String,
    required: true,
  },
  returns: {
    type: Number,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Investment = mongoose.model("Investment", investmentSchema);

export default Investment;