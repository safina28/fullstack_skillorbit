import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDatabase = async () => {
  mongoose.set('strictQuery', true);
  const connection = await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10_000 });
  console.info(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
};
