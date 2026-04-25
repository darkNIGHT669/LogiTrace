"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shipmentService = exports.ShipmentService = void 0;
const prisma_1 = require("../config/prisma");
const log_service_1 = require("./log.service");
class ShipmentService {
    async createShipment(input) {
        const start = Date.now();
        const created = await prisma_1.prisma.shipment.create({
            data: {
                origin: input.origin,
                destination: input.destination,
                status: input.status,
                ...(input.latencyRecord !== undefined ? { latencyRecord: input.latencyRecord } : {})
            }
        });
        await log_service_1.logService.createLog({
            queryType: "CREATE_SHIPMENT",
            executionTime: Date.now() - start
        });
        return {
            id: created.id,
            origin: created.origin,
            destination: created.destination,
            status: created.status,
            createdAt: created.createdAt,
            latencyRecord: created.latencyRecord
        };
    }
}
exports.ShipmentService = ShipmentService;
exports.shipmentService = new ShipmentService();
