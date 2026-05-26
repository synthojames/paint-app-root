"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setChannelId = setChannelId;
exports.getChannelId = getChannelId;
let appChannelId = "";
function setChannelId(id) {
    appChannelId = id;
}
function getChannelId() {
    return appChannelId;
}
