"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_js_1 = __importDefault(require("./app.js"));
const environment_js_1 = require("./config/environment.js");
const winston_js_1 = __importDefault(require("./infrastructure/logger/winston.js"));
const db_js_1 = require("./infrastructure/database/db.js");
const server = app_js_1.default.listen(environment_js_1.env.PORT, () => {
    winston_js_1.default.info(`Server running on port ${environment_js_1.env.PORT}`);
});
const shutdown = (signal) => {
    winston_js_1.default.info(`${signal} received. Starting graceful shutdown...`);
    server.close(async (error) => {
        if (error) {
            winston_js_1.default.error('Error while closing HTTP server', { error });
            process.exitCode = 1;
        }
        try {
            await db_js_1.prisma.$disconnect();
            winston_js_1.default.info('Database connection closed successfully.');
        }
        catch (error) {
            winston_js_1.default.error('Error while disconnecting Prisma', { error });
            process.exitCode = 1;
        }
    });
};
process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
//# sourceMappingURL=server.js.map