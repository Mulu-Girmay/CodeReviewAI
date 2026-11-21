"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_js_1 = require("./config/express.js");
const exceptionHandler_js_1 = require("./middleware/exceptionHandler.js");
const app = (0, express_js_1.createExpressApp)();
// Register routes here later.
// Error handling must come after routes.
app.use(exceptionHandler_js_1.exceptionHandler);
exports.default = app;
//# sourceMappingURL=app.js.map