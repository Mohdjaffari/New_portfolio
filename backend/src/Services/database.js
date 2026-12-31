import mongoose from "mongoose";

let connectionPromise;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not configured");
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured");

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI, {
      retryWrites: false,
      serverSelectionTimeoutMS: 10000,
    }).then(() => mongoose.connection).finally(() => {
      connectionPromise = undefined;
    });
  }
  return connectionPromise;
}
