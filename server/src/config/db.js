import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the configured connection URI.
 * Exits the process on initial connection failure so misconfiguration fails fast.
 */
export async function connectDatabase(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  mongoose.set('strictQuery', true);
  const connection = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
  return connection;
}
