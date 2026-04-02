import app from "./app.js";
import connectDB from "./config/db.js";

// Connect Database
connectDB();

// Start Server
const PORT = 3000;

// ✅ Change 0.0.0.0 → 127.0.0.1
app.listen(PORT, "127.0.0.1", () => {
  console.log(`Server running on port ${PORT}`);
});