"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiRoutes = void 0;
const express_1 = require("express");
const performance_1 = require("./performance");
const shipmentsRoutes_1 = require("./shipmentsRoutes");
const apiRoutes = (0, express_1.Router)();
exports.apiRoutes = apiRoutes;
apiRoutes.get("/health", (_req, res) => {
    res.status(200).json({ status: "active", timestamp: new Date() });
});
apiRoutes.use("/performance", performance_1.performanceRoutes);
apiRoutes.use("/shipments", shipmentsRoutes_1.shipmentsRoutes);
