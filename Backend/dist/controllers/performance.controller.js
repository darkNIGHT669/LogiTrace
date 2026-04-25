"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPerformanceComparisonHandler = void 0;
const performanceService_1 = require("../services/performanceService");
const getPerformanceComparisonHandler = async (_req, res) => {
    try {
        const payload = await (0, performanceService_1.getPerformanceComparison)();
        res.status(200).json(payload);
    }
    catch (error) {
        res.status(500).json({
            error: "Unable to compute performance benchmark",
            details: error instanceof Error ? error.message : "Unknown error"
        });
    }
};
exports.getPerformanceComparisonHandler = getPerformanceComparisonHandler;
