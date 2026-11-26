"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createExpressApp = void 0;
const express_1 = __importDefault(require("express"));
const requestLogger_js_1 = require("../middleware/requestLogger.js");
const createExpressApp = () => {
    const app = (0, express_1.default)();
    // Log incoming HTTP requests.
    app.use(requestLogger_js_1.requestLogger);
    // Parse incoming request bodies.
    app.use(express_1.default.json());
    app.use(express_1.default.urlencoded({ extended: true }));
    return app;
};
exports.createExpressApp = createExpressApp;
//# sourceMappingURL=express.js.map