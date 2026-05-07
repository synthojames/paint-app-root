"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.drawService = exports.DrawService = void 0;
const gen_server_1 = require("@paintapp/gen-server");
class DrawService extends gen_server_1.DrawServiceBase {
    async draw(request, client) {
        throw new Error("Not Implemented");
    }
    async undo(request, client) {
        throw new Error("Not Implemented");
    }
    async clear(request, client) {
        throw new Error("Not Implemented");
    }
}
exports.DrawService = DrawService;
exports.drawService = new DrawService();
