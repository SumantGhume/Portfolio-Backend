import "dotenv/config";
import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  if (process.env.MONGO_URI) {
    try {
      await connectDB();
      console.log("MongoDB connected successfully.");
    } catch (err) {
      console.warn("MongoDB connection warning (will retry on requests):", err.message);
    }
  } else {
    console.warn("MONGO_URI not set in .env — copy .env.example to .env and add your URI.");
  }

  app.listen(PORT, () => {
    console.log(`Portfolio API running on http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
  });
}

start();
