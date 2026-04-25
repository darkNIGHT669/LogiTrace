"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.comparePerformance = void 0;
const performanceService_1 = require("../services/performanceService");
const comparePerformance = (_req, res) => {
    const comparison = (0, performanceService_1.getPerformanceComparison)();
    res.status(200).json(comparison);
};
exports.comparePerformance = comparePerformance;
