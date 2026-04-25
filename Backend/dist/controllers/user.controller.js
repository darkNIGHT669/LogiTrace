"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createUser = void 0;
const user_service_1 = require("../services/user.service");
const createUser = async (req, res, next) => {
    try {
        const user = await user_service_1.userService.createUser(req.body);
        res.status(201).json({
            success: true,
            data: user
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createUser = createUser;
