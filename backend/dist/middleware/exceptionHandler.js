"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.exceptionHandler = void 0;
const app_error_js_1 = require("../common/errors/app-error.js");
const environment_js_1 = require("../config/environment.js");
const winston_js_1 = __importDefault(require("../infrastructure/logger/winston.js"));
const exceptionHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }
    const statusCode = error instanceof app_error_js_1.AppError ? error.statusCode : 500;
    const message = error instanceof app_error_js_1.AppError ? error.message : 'Internal server error';
    const isExpectedError = error instanceof app_error_js_1.AppError;
    winston_js_1.default.error('Request failed', {
        method: req.method,
        path: req.path,
        statusCode,
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: isExpectedError ? error.message : 'Unhandled request error',
        ...(isExpectedError && { stack: error.stack }),
    });
    res.status(statusCode).json({
        success: false,
        message,
        ...(environment_js_1.env.NODE_ENV !== 'production' && {
            stack: error instanceof Error ? error.stack : undefined,
        }),
    });
};
exports.exceptionHandler = exceptionHandler;
//# sourceMappingURL=exceptionHandler.js.map