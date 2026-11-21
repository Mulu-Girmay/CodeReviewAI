"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const winston_1 = __importDefault(require("winston"));
const environment_js_1 = require("../../config/environment.js");
const logger = winston_1.default.createLogger({
    level: environment_js_1.env.NODE_ENV === 'development' ? 'debug' : 'info',
    defaultMeta: {
        service: 'code-review-backend',
    },
    format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.errors({ stack: true }), winston_1.default.format.json()),
    transports: [
        new winston_1.default.transports.Console(),
    ],
});
exports.default = logger;
//# sourceMappingURL=winston.js.map