"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shipmentsRoutes = void 0;
const express_1 = require("express");
const shipmentsController_1 = require("../controllers/shipmentsController");
const shipmentsRoutes = (0, express_1.Router)();
exports.shipmentsRoutes = shipmentsRoutes;
shipmentsRoutes.get("/live", shipmentsController_1.getLiveShipmentsHandler);
