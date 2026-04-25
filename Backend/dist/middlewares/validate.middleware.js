"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const zod_1 = require("zod");
const validate = (schema) => (req, _res, next) => {
    try {
        schema.parse({
            body: req.body,
            params: req.params,
            query: req.query
        });
        next();
    }
    catch (error) {
        if (error instanceof zod_1.ZodError) {
            next({
                statusCode: 400,
                message: "Validation failed",
                details: error.flatten()
            });
            return;
        }
        next(error);
    }
};
exports.validate = validate;
