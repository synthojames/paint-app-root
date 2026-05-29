"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.boardService = exports.BoardService = void 0;
const gen_server_1 = require("@paintapp/gen-server");
const crypto_1 = require("crypto");
const appConfig_1 = require("./appConfig");
const database_1 = __importDefault(require("./database"));
class BoardService extends gen_server_1.BoardServiceBase {
    async createBoard(request, client) {
        try {
            const boardID = (0, crypto_1.randomUUID)();
            const channelID = (0, appConfig_1.getChannelId)();
            const boardName = request.boardName;
            if (!boardName || boardName.trim() === "") {
                throw new Error("Board name is required");
            }
            const now = Date.now();
            const stmt = database_1.default.prepare('INSERT INTO board (boardID, channelID, boardName, createdAt, updatedAt) VALUES (?,?,?,?,?)');
            stmt.run(boardID, channelID, boardName, now, now);
            return { boardID };
        }
        catch (error) {
            console.error("createBoard error:", error);
            throw new Error("Could not generate board");
        }
    }
    async listBoard(request, client) {
        try {
            const boards = [];
            const channelID = (0, appConfig_1.getChannelId)();
            const stmt = database_1.default.prepare('SELECT * FROM board where channelID = ?');
            const rows = stmt.all(channelID);
            for (const row of rows) {
                boards.push(row);
            }
            return { boards };
        }
        catch {
            throw new Error("Unable to retrieve board list");
        }
    }
    async deleteBoard(request, client) {
        try {
            const boardID = request.boardID;
            const stmt = database_1.default.prepare('DELETE FROM board where boardID = ?');
            stmt.run(boardID);
        }
        catch {
            throw new Error("Unable to delete the board");
        }
    }
}
exports.BoardService = BoardService;
exports.boardService = new BoardService();
