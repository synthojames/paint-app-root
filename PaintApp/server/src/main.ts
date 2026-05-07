import { rootServer, RootAppStartState } from "@rootsdk/server-app";
import { boardService } from "./boardService";
import { drawService } from "./drawService";
import { pageService } from "./pageService";

async function onStarting(state: RootAppStartState) {
  rootServer.lifecycle.addService(boardService);
  rootServer.lifecycle.addService(drawService);
  rootServer.lifecycle.addService(pageService);
}

(async () => {
  await rootServer.lifecycle.start(onStarting);
})();
