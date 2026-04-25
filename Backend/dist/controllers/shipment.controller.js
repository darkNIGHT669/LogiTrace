"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createShipment = void 0;
const shipment_service_1 = require("../services/shipment.service");
const createShipment = async (req, res, next) => {
    try {
        const shipment = await shipment_service_1.shipmentService.createShipment(req.body);
        res.status(201).json({
            success: true,
            data: shipment
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createShipment = createShipment;
