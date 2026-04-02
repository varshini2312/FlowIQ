import Investment from "../models/Investment.js";

// Create investment data
export const createInvestment = async (req, res) => {
  try {
    const { amount, duration, riskLevel } = req.body;

    // Simple return calculation
    let rate = 5;

    if (riskLevel === "medium") {
      rate = 10;
    } else if (riskLevel === "high") {
      rate = 15;
    }

    const returns = (amount * rate * duration) / 100;

    const investment = new Investment({
      amount,
      duration,
      riskLevel,
      returns,
    });

    await investment.save();

    res.status(201).json(investment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};