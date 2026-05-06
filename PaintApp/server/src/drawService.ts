import { Client } from "@rootsdk/server-app";
import { DrawRequest, UndoRequest, UndoResponse, ClearRequest, ClearResponse } from "@paintapp/gen-shared";
import { DrawServiceBase } from "@paintapp/gen-server";

export class DrawService extends DrawServiceBase {
    async draw(request: DrawRequest, client: Client):Promise<void>{
        throw new Error ("Not Implemented");
    }
    async undo(request: UndoRequest, client: Client):Promise<UndoResponse>{
        throw new Error ("Not Implemented");
    }
    async clear(request:ClearRequest, client: Client):Promise<ClearResponse>{
        throw new Error ("Not Implemented");
        
    }
}

export const drawService = new DrawService();