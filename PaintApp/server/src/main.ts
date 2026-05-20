import { rootServer, RootAppStartState } from "@rootsdk/server-app";
import { boardService } from "./boardService";
import { drawService } from "./drawService";
import { pageService } from "./pageService";
import {initializeDatabase} from "./database";
import { setChannelId } from "./appConfig";

async function onStarting(state: RootAppStartState) {
  setChannelId(state.channelId);
  rootServer.lifecycle.addService(boardService);
  rootServer.lifecycle.addService(drawService);
  rootServer.lifecycle.addService(pageService);
  initializeDatabase();
}

(async () => {
  await rootServer.lifecycle.start(onStarting);
})();

export {appChannelId};