const mongoose = require("mongoose");

// Reuse the Mongoose connection across warm Vercel Function invocations
// so serverless cold/warm traffic does not exhaust Atlas M0 connection limits.
const cached = global.__mongooseCache || (global.__mongooseCache = { conn: null, promise: null });

const connectDB = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI environment variable is not configured");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGO_URI, {
        // Serverless pool tuned for Atlas M0 free tier (3 replica members)
        maxPoolSize: 5,
        minPoolSize: 0,
        maxIdleTimeMS: 30000,
        serverSelectionTimeoutMS: 8000,
        socketTimeoutMS: 30000,
      })
      .then((m) => {
        console.log(`MongoDB connected: ${m.connection.host}`);
        return m;
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

module.exports = connectDB;
