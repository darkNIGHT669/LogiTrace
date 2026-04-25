"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = exports.UserService = void 0;
const prisma_1 = require("../config/prisma");
const log_service_1 = require("./log.service");
class UserService {
    async createUser(input) {
        const start = Date.now();
        const created = await prisma_1.prisma.user.create({
            data: {
                email: input.email,
                password: input.password,
                role: input.role
            }
        });
        await log_service_1.logService.createLog({
            queryType: "CREATE_USER",
            executionTime: Date.now() - start
        });
        return {
            id: created.id,
            email: created.email,
            role: created.role,
            createdAt: created.createdAt
        };
    }
}
exports.UserService = UserService;
exports.userService = new UserService();
