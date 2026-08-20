import { Client } from "@rootsdk/server-app";
import { DrawRequest, UndoRequest, UndoResponse, ClearRequest, ClearResponse, DrawEvent, DrawOperation, ClearEvent, UndoEvent } from "@paintapp/gen-shared";
import { DrawServiceBase } from "@paintapp/gen-server";
import { randomUUID } from "crypto";
import db from "./database";
import { snapshotService } from "./snapshotService";

export class DrawService extends DrawServiceBase {
    async draw(request: DrawRequest, client: Client):Promise<void>{
        try{
            const operationID = randomUUID();
            const boardID = request.boardID
            const userID = request.userID;
            const pageID = request.pageID;
            const strokeID = request.strokeID;
            const strokeSize = request.strokeSize
            const color = request.color;
            const tool = request.tool;
            const xAxis = request.xAxis;
            const yAxis = request.yAxis;
            const now = Date.now();

            // Insert the operation first
            const stmt = db.prepare('INSERT into DrawOperation (operationID, boardID, userID, pageID, strokeID, strokeSize, color, tool, xAxis, yAxis, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            stmt.run(operationID,boardID, userID,pageID,strokeID,strokeSize,color,tool,xAxis,yAxis,now);

            // Check if snapshot is needed (async, don't block the draw operation)
            snapshotService.checkAndCreateSnapshot(pageID).catch(err => {
                console.error('Failed to create snapshot:', err);
            });

            const event: DrawEvent = {
                operation: {
                    operationID, strokeID, userID, pageID, boardID, tool, color, strokeSize, xAxis, yAxis,timestamp: BigInt(now)
                }
            };
            this.broadcastDraw(event, "all", client);
        } catch {
            throw new Error ("Could not send the draw");
        }
    }
    async undo(request: UndoRequest, client: Client): Promise<UndoResponse> {
    const userID = request.userID;
    const pageID = request.pageID;
    const row = db.prepare('SELECT strokeID FROM drawOperation WHERE userID = ? AND pageID = ? ORDER BY timestamp DESC LIMIT 1').get(userID, pageID) as any;
    if (!row) throw new Error("No stroke to undo!");
    db.prepare('DELETE FROM drawOperation WHERE strokeID = ?').run(row.strokeID);
    const event: UndoEvent = { strokeID: row.strokeID, pageID };
    this.broadcastUndo(event, "all", client);
    return { strokeID: row.strokeID };
    }
    async clear(request:ClearRequest, client: Client):Promise<ClearResponse>{
        try{
            const pageID = request.pageID;
            const stmt = db.prepare('DELETE from drawOperation WHERE pageID = ?');
            stmt.run(pageID);
            // Also delete all snapshots for this page since we're clearing everything
            snapshotService.deletePageSnapshots(pageID);
            const event: ClearEvent = { pageID };
            this.broadcastClear(event, "all", client);
            return {pageID: pageID};
        } catch {
            throw new Error ("Could not clear the board");
        }
    }
}

export const drawService = new DrawService();