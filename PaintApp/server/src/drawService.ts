import { Client } from "@rootsdk/server-app";
import { DrawRequest, UndoRequest, UndoResponse, ClearRequest, ClearResponse, DrawEvent, DrawOperation, ClearEvent, UndoEvent } from "@paintapp/gen-shared";
import { DrawServiceBase } from "@paintapp/gen-server";
import { randomUUID } from "crypto";
import db from "./database"

export class DrawService extends DrawServiceBase {
    async draw(request: DrawRequest, client: Client):Promise<void>{
        try{
            const operationID = randomUUID();
            const userID = request.userID;
            const pageID = request.pageID;
            const strokeID = request.strokeID;
            const color = request.color;
            const tool = request.tool;
            const xAxis = request.xAxis;
            const yAxis = request.yAxis;
            const now = Date.now();
            const stmt = db.prepare('INSERT into DrawOperation (operationID, userID, pageID, strokeID, color, tool, xAxis, yAxis, now) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?');
            stmt.run(operationID,userID,pageID,strokeID,color,tool,xAxis,yAxis,now);
            this.broadcastDraw(event, "all", client);
        } catch {
            throw new Error ("Could not send the draw");
        }
    }
    async undo(request: UndoRequest, client: Client):Promise<UndoResponse>{
        throw new Error ("Not Implemented");
    }
    async clear(request:ClearRequest, client: Client):Promise<ClearResponse>{
        throw new Error ("Not Implemented");
        
    }
}

export const drawService = new DrawService();