import Transport from "../models/Transport.js";

// Create transport data
export const createTransport = async (req, res) => {
  try {
    const { city, distance, mode } = req.body;

    let costPerKm = 5;
    let speed = 40;

    if (mode === "car") {
      costPerKm = 10;
      speed = 60;
    } else if (mode === "bus") {
      costPerKm = 3;
      speed = 40;
    } else if (mode === "bike") {
      costPerKm = 2;
      speed = 50;
    }

    const cost = distance * costPerKm;
    const time = distance / speed;

    const transport = new Transport({
      city,
      distance,
      mode,
      cost,
      time,
    });

    await transport.save();

    res.status(201).json(transport);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};