import { Router } from "express";
import { comparePerformance } from "../controllers/performanceController";

const performanceRoutes = Router();

performanceRoutes.get("/compare", comparePerformance);

export { performanceRoutes };
