"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedSimulationShipments = void 0;
const prisma_1 = require("../config/prisma");
const STATUSES = ["Created", "In Transit", "At Hub", "Out for Delivery", "Delivered"];
const CITIES = ["Riyadh", "Dubai", "Jeddah", "Abu Dhabi", "Doha", "Dammam"];
const randomFrom = (items) => {
    const index = Math.floor(Math.random() * items.length);
    return items[index];
};
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomTrackingNumber = () => `LT-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
const generateShipment = () => {
    const origin = randomFrom(CITIES);
    const destination = randomFrom(CITIES.filter((city) => city !== origin));
    return {
        trackingNumber: randomTrackingNumber(),
        status: randomFrom(STATUSES),
        origin,
        destination,
        latencyMs: randomInt(80, 300),
        documentScans: randomInt(2, 35),
        timestamp: new Date(Date.now() - randomInt(0, 7 * 24 * 60 * 60 * 1000))
    };
};
const seedSimulationShipments = async () => {
    const shipmentCount = await prisma_1.prisma.shipment.count();
    if (shipmentCount >= 50) {
        return;
    }
    const recordsToCreate = 50 - shipmentCount;
    const records = Array.from({ length: recordsToCreate }, generateShipment);
    await prisma_1.prisma.shipment.createMany({
        data: records
    });
};
exports.seedSimulationShipments = seedSimulationShipments;
