"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createShipmentSchema = void 0;
const zod_1 = require("zod");
const enums_1 = require("../models/enums");
exports.createShipmentSchema = zod_1.z.object({
    body: zod_1.z.object({
        origin: zod_1.z.string().min(1),
        destination: zod_1.z.string().min(1),
        status: zod_1.z.nativeEnum(enums_1.ShipmentStatus),
        latencyRecord: zod_1.z.number().int().nonnegative().optional()
    })
});
