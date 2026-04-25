import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import { prisma } from "./config/prisma";
import { apiRoutes } from "./routes";
import { seedSimulationShipments } from "./services/simulationService";

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000"
  })
);
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

app.use("/api", apiRoutes);

const startServer = async () => {
  await seedSimulationShipments();

  app.listen(env.port, () => {
    console.log(`LogiTrace backend running at http://localhost:${env.port}`);
  });
};

startServer().catch(async (error) => {
  console.error("Failed to start server", error);
  await prisma.$disconnect();
  process.exit(1);
});

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
