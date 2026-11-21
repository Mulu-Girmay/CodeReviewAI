"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_js_1 = __importDefault(require("./app.js"));
const environment_js_1 = require("./config/environment.js");
const winston_js_1 = __importDefault(require("./infrastructure/logger/winston.js"));
app_js_1.default.listen(environment_js_1.env.PORT, () => {
    winston_js_1.default.info(`Server running on port ${environment_js_1.env.PORT}`);
});
//# sourceMappingURL=server.js.map