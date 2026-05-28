"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pageService = exports.PageService = void 0;
const gen_server_1 = require("@paintapp/gen-server");
const crypto_1 = require("crypto");
const database_1 = __importDefault(require("./database"));
class PageService extends gen_server_1.PageServiceBase {
    async createPage(request, client) {
        try {
            const pageID = (0, crypto_1.randomUUID)();
            const boardID = request.boardID;
            const pageName = request.pageName;
            const now = Date.now();
            const orderRow = database_1.default.prepare('SELECT MAX(pageOrder) as maxOrder FROM page WHERE boardID = ?').get(boardID);
            const pageOrder = (orderRow?.maxOrder ?? -1) + 1;
            const stmt = database_1.default.prepare('INSERT INTO page (pageID, boardID, pageName, pageOrder, createdAt) VALUES (?, ?, ?, ?, ?)');
            stmt.run(pageID, boardID, pageName, pageOrder, now);
            return { pageID };
        }
        catch {
            throw new Error("Could not create new page");
        }
    }
    async listPages(request, client) {
        try {
            const pages = [];
            const boardID = request.boardID;
            const stmt = database_1.default.prepare('SELECT * from page where boardID = ?');
            const rows = stmt.all(boardID);
            for (const row of rows) {
                pages.push(row);
            }
            return { pages };
        }
        catch {
            throw new Error("Could not list all pages");
        }
    }
    async deletePage(request, client) {
        try {
            const pageID = request.pageID;
            const stmt = database_1.default.prepare('DELETE FROM page where pageID = ?');
            stmt.run(pageID);
        }
        catch {
            throw new Error("Could not delete page");
        }
    }
    async getPageOperations(request, client) {
        try {
            const drawOperations = [];
            const pageID = request.pageID;
            const stmt = database_1.default.prepare('SELECT * FROM drawOperation WHERE pageID = ? ORDER BY timestamp ASC LIMIT 10000');
            const rows = stmt.all(pageID);
            for (const row of rows) {
                drawOperations.push(row);
            }
            return { drawOperations };
        }
        catch (error) {
            console.error("getPageOperations error:", error);
            throw new Error("Could not list draw operations");
        }
    }
}
exports.PageService = PageService;
exports.pageService = new PageService();
