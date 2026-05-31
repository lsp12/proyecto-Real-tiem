import mongoose from "mongoose";

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/realtime-chat";

// In-memory flag so routes can check DB health without querying Atlas
let db_is_ready = false;

export function isDatabaseReady(): boolean {
  return db_is_ready;
}

export async function connectDatabase(): Promise<void> {
  try {
    mongoose.connection.on("connected", () => {
      db_is_ready = true;
      console.log("[db] mongodb connected");
    });

    mongoose.connection.on("disconnected", () => {
      db_is_ready = false;
      console.warn("[db] mongodb disconnected — atlas may be sleeping");
    });

    mongoose.connection.on("error", (err) => {
      db_is_ready = false;
      console.error("[db] mongodb error:", err.message);
    });

    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 8000, // Fail fast if Atlas is sleeping
    });

    db_is_ready = true;
    console.log(
      "[db] connected to:",
      MONGO_URI.replace(/:\/\/.*@/, "://<credentials>@"),
    );
  } catch (error) {
    // Don't exit the process — let the health endpoint report the outage
    db_is_ready = false;
    console.error(
      "[db] initial connection failed — server will start but db is unavailable",
    );
  }
}
