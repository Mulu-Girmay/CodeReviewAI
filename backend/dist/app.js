"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_js_1 = require("./config/express.js");
const exceptionHandler_js_1 = require("./middleware/exceptionHandler.js");
const routes_js_1 = __importDefault(require("./config/routes.js"));
const app = (0, express_js_1.createExpressApp)();
// Register API routes.
app.use('/api', routes_js_1.default);
// Error handling must come after routes.
app.use(exceptionHandler_js_1.exceptionHandler);
exports.default = app;
//# sourceMappingURL=app.js.map