import Living from "../models/Living.js";

// Create living cost data
export const createLiving = async (req, res) => {
  try {
    const { city, rent, food, utilities } = req.body;

    // Total calculation
    const total = rent + food + utilities;

    const living = new Living({
      city,
      rent,
      food,
      utilities,
      total,
    });

    await living.save();

    res.status(201).json(living);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};