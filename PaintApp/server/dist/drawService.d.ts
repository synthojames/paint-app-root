import { Client } from "@rootsdk/server-app";
import { DrawRequest, UndoRequest, UndoResponse, ClearRequest, ClearResponse } from "@paintapp/gen-shared";
import { DrawServiceBase } from "@paintapp/gen-server";
export declare class DrawService extends DrawServiceBase {
    draw(request: DrawRequest, client: Client): Promise<void>;
    undo(request: UndoRequest, client: Client): Promise<UndoResponse>;
    clear(request: ClearRequest, client: Client): Promise<ClearResponse>;
}
export declare const drawService: DrawService;
