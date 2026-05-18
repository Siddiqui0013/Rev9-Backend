import dotenv from "dotenv";
dotenv.config();

import { app } from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import { startWorker } from "./src/jobs/worker.js";
import { startCronJob } from "./src/jobs/cron.js";

const startServer = async () => {
  try {
    await connectDB();
    startWorker();
    startCronJob();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}\nlink: http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("Application Failed to Start!! ", error);
    process.exit(1);
  }
};

startServer();