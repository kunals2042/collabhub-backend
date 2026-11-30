import 'dotenv/config';

import app from './app.js';
import prisma from './config/database.js';

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await prisma.$connect();

    await prisma.$queryRaw`SELECT 1`;

    console.log('PostgreSQL connected successfully');

    app.listen(PORT, () => {
      console.log(
        `CollabHub server running on port ${PORT}`
      );

      console.log(
        `Environment: ${process.env.NODE_ENV}`
      );
    });
  } catch (error) {
    console.error('Failed to start server:', error);

    process.exit(1);
  }
};

startServer();