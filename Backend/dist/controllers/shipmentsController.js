"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLiveShipmentsHandler = void 0;
const zod_1 = require("zod");
const shipmentService_1 = require("../services/shipmentService");
const shipmentSchema = zod_1.z
    .object({
    id: zod_1.z.string(),
    trackingNumber: zod_1.z.string(),
    status: zod_1.z.string(),
    origin: zod_1.z.string(),
    destination: zod_1.z.string(),
    latencyMs: zod_1.z.number(),
    documentScans: zod_1.z.number(),
    timestamp: zod_1.z.date()
})
    .strict();
const liveShipmentsResponseSchema = zod_1.z
    .object({
    mode: zod_1.z.literal("polling"),
    websocketReady: zod_1.z.boolean(),
    shipments: zod_1.z.array(shipmentSchema)
})
    .strict();
const getLiveShipmentsHandler = async (_req, res) => {
    const payload = await (0, shipmentService_1.getLiveShipments)();
    res.status(200).json(liveShipmentsResponseSchema.parse(payload));
};
exports.getLiveShipmentsHandler = getLiveShipmentsHandler;
