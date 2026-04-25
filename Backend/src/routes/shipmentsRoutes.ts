import { Router } from "express";
import {
  getLiveShipmentsHandler,
  postShipmentsBatchHandler
} from "../controllers/shipmentsController";

const shipmentsRoutes = Router();

shipmentsRoutes.get("/live", getLiveShipmentsHandler);
shipmentsRoutes.post("/batch", postShipmentsBatchHandler);

export { shipmentsRoutes };
