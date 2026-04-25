"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logService = exports.LogService = void 0;
const prisma_1 = require("../config/prisma");
class LogService {
    async createLog(input) {
        const created = await prisma_1.prisma.logEntry.create({
            data: {
                queryType: input.queryType,
                executionTime: input.executionTime
            }
        });
        return {
            id: created.id,
            queryType: created.queryType,
            executionTime: created.executionTime,
            timestamp: created.timestamp
        };
    }
}
exports.LogService = LogService;
exports.logService = new LogService();
