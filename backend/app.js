import express from "express";
import cors from "cors";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ✅ Test route (VERY IMPORTANT)
app.get("/", (req, res) => {
  res.send("Server is working");
});

export default app;