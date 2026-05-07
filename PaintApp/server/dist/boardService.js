"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.boardService = exports.BoardService = void 0;
const gen_server_1 = require("@paintapp/gen-server");
class BoardService extends gen_server_1.BoardServiceBase {
    async createBoard(request, client) {
        throw new Error("Not Implemented");
    }
    async listBoard(request, client) {
        throw new Error("Not Implemented");
    }
    async deleteBoard(request, client) {
        throw new Error("Not Implemented");
    }
}
exports.BoardService = BoardService;
exports.boardService = new BoardService();
