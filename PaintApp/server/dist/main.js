"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const server_app_1 = require("@rootsdk/server-app");
const boardService_1 = require("./boardService");
const drawService_1 = require("./drawService");
const pageService_1 = require("./pageService");
const database_1 = require("./database");
const appConfig_1 = require("./appConfig");
async function onStarting(state) {
    (0, appConfig_1.setChannelId)(state.channelId);
    server_app_1.rootServer.lifecycle.addService(boardService_1.boardService);
    server_app_1.rootServer.lifecycle.addService(drawService_1.drawService);
    server_app_1.rootServer.lifecycle.addService(pageService_1.pageService);
    (0, database_1.initializeDatabase)();
}
(async () => {
    await server_app_1.rootServer.lifecycle.start(onStarting);
})();
