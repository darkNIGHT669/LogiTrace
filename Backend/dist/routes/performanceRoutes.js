"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.performanceRoutes = void 0;
const express_1 = require("express");
const performanceController_1 = require("../controllers/performanceController");
const performanceRoutes = (0, express_1.Router)();
exports.performanceRoutes = performanceRoutes;
performanceRoutes.get("/compare", performanceController_1.comparePerformance);
