"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLiveShipments = void 0;
const prisma_1 = require("../config/prisma");
const getLiveShipments = async () => {
    const shipments = await prisma_1.prisma.shipment.findMany({
        orderBy: {
            timestamp: "desc"
        },
        take: 20
    });
    return {
        mode: "polling",
        websocketReady: true,
        shipments
    };
};
exports.getLiveShipments = getLiveShipments;
