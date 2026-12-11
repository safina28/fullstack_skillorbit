
import dns from 'node:dns';
import 'dotenv/config';

import { app } from './app.js';
import { connectDatabase } from './config/database.js';
import { env, validateEnvironment } from './config/env.js';

// Configure DNS before connecting to MongoDB
dns.setServers(['8.8.8.8', '8.8.4.4']);

const start = async () => {
  validateEnvironment();

  await connectDatabase();

  app.listen(env.port, () => {
    console.info(`SkillOrbit API listening on port ${env.port}`);
  });
};

start().catch((error) => {
  console.error('Unable to start SkillOrbit API:', error);
  process.exit(1);
});
