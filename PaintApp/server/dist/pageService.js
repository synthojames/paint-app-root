"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pageService = exports.PageService = void 0;
const gen_server_1 = require("@paintapp/gen-server");
class PageService extends gen_server_1.PageServiceBase {
    async createPage(request, client) {
        throw new Error("Not implemented");
    }
    async listPages(request, client) {
        throw new Error("Not Implemented");
    }
    async deletePage(request, client) {
        throw new Error("Not Implemented");
    }
    async getPageOperations(request, client) {
        throw new Error("Not Implemented");
    }
}
exports.PageService = PageService;
exports.pageService = new PageService();
