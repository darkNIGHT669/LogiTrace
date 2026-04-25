"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.notFoundHandler = void 0;
const notFoundHandler = (_req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
};
exports.notFoundHandler = notFoundHandler;
const errorHandler = (error, _req, res, _next) => {
    res.status(error.statusCode ?? 500).json({
        success: false,
        message: error.message ?? "Internal server error",
        details: error.details
    });
};
exports.errorHandler = errorHandler;
