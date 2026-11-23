"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const adapter_pg_1 = require("@prisma/adapter-pg");
const client_js_1 = require("../../generated/prisma/client.js");
const environment_js_1 = require("../../config/environment.js");
const adapter = new adapter_pg_1.PrismaPg({
    connectionString: environment_js_1.env.DATABASE_URL,
});
exports.prisma = new client_js_1.PrismaClient({
    adapter,
});
//# sourceMappingURL=db.js.map