import mongoose from 'mongoose';

export const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;
  if (!mongoURI) {
    console.warn("WARNING: MONGO_URI is not defined. Using in-memory mock database.");
    global.isMockDatabase = true;
    return;
  }
  try {
    const conn = await mongoose.connect(mongoURI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.isMockDatabase = false;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.warn("Falling back to in-memory mock database.");
    global.isMockDatabase = true;
  }
};
