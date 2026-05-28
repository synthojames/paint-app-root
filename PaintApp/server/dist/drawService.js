"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.drawService = exports.DrawService = void 0;
const gen_server_1 = require("@paintapp/gen-server");
const crypto_1 = require("crypto");
const database_1 = __importDefault(require("./database"));
class DrawService extends gen_server_1.DrawServiceBase {
    async draw(request, client) {
        try {
            const operationID = (0, crypto_1.randomUUID)();
            const boardID = request.boardID;
            const userID = request.userID;
            const pageID = request.pageID;
            const strokeID = request.strokeID;
            const strokeSize = request.strokeSize;
            const color = request.color;
            const tool = request.tool;
            const xAxis = request.xAxis;
            const yAxis = request.yAxis;
            const now = Date.now();
            const countRow = database_1.default.prepare('SELECT COUNT(*) as count FROM drawOperation WHERE pageID = ?').get(pageID);
            if (countRow.count >= 10000) {
                throw new Error("Page is full - TODO: implement snapshot system");
            }
            const event = {
                operation: {
                    operationID, strokeID, userID, pageID, boardID, tool, color, strokeSize, xAxis, yAxis, timestamp: BigInt(now)
                }
            };
            const stmt = database_1.default.prepare('INSERT into DrawOperation (operationID, boardID, userID, pageID, strokeID, strokeSize, color, tool, xAxis, yAxis, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            stmt.run(operationID, boardID, userID, pageID, strokeID, strokeSize, color, tool, xAxis, yAxis, now);
            this.broadcastDraw(event, "all", client);
        }
        catch {
            throw new Error("Could not send the draw");
        }
    }
    async undo(request, client) {
        const userID = request.userID;
        const pageID = request.pageID;
        const row = database_1.default.prepare('SELECT strokeID FROM drawOperation WHERE userID = ? AND pageID = ? ORDER BY timestamp DESC LIMIT 1').get(userID, pageID);
        if (!row)
            throw new Error("No stroke to undo!");
        database_1.default.prepare('DELETE FROM drawOperation WHERE strokeID = ?').run(row.strokeID);
        const event = { strokeID: row.strokeID, pageID };
        this.broadcastUndo(event, "all", client);
        return { strokeID: row.strokeID };
    }
    async clear(request, client) {
        try {
            const pageID = request.pageID;
            const stmt = database_1.default.prepare('DELETE from drawOperation WHERE pageID = ?');
            stmt.run(pageID);
            const event = { pageID };
            this.broadcastClear(event, "all", client);
            return { pageID: pageID };
        }
        catch {
            throw new Error("Could not clear the board");
        }
    }
}
exports.DrawService = DrawService;
exports.drawService = new DrawService();
