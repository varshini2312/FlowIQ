import Travel from "../models/Travel.js";

// Create travel data
export const createTravel = async (req, res) => {
  try {
    const { fromCity, toCity, budget, days } = req.body;

    // Simple estimation logic
    const dailyExpense = 2000;
    const travelCost = 3000;

    const estimatedCost = days * dailyExpense + travelCost;

    const travel = new Travel({
      fromCity,
      toCity,
      budget,
      days,
      estimatedCost,
    });

    await travel.save();

    res.status(201).json(travel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};