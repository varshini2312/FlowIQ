import History from "../models/History.js";

// Save history
export const createHistory = async (req, res) => {
  try {
    const { type, data } = req.body;

    const history = new History({
      type,
      data,
    });

    await history.save();

    res.status(201).json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all history
export const getHistory = async (req, res) => {
  try {
    const history = await History.find().sort({ createdAt: -1 });

    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};