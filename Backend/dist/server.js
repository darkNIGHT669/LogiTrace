"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const env_1 = require("./config/env");
const prisma_1 = require("./config/prisma");
const routes_1 = require("./routes");
const simulationService_1 = require("./services/simulationService");
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: "http://localhost:3000"
}));
app.use((0, helmet_1.default)());
app.use((0, morgan_1.default)("dev"));
app.use(express_1.default.json());
app.use("/api", routes_1.apiRoutes);
const startServer = async () => {
    await (0, simulationService_1.seedSimulationShipments)();
    app.listen(env_1.env.port, () => {
        console.log(`LogiTrace backend running at http://localhost:${env_1.env.port}`);
    });
};
startServer().catch(async (error) => {
    console.error("Failed to start server", error);
    await prisma_1.prisma.$disconnect();
    process.exit(1);
});
process.on("SIGINT", async () => {
    await prisma_1.prisma.$disconnect();
    process.exit(0);
});
process.on("SIGTERM", async () => {
    await prisma_1.prisma.$disconnect();
    process.exit(0);
});
