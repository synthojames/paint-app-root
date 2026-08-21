import { Client } from "@rootsdk/server-app";
import { ListBoardsRequest, CreateBoardRequest, DeleteBoardRequest, ListBoardsResponse, CreateBoardResponse, Board} from "@paintapp/gen-shared";
import { BoardServiceBase } from "@paintapp/gen-server";
import { randomUUID } from 'crypto';
import { getChannelId } from "./appConfig"
import db from "./database";
import { isCommunityAdmin, assertCanDelete } from "./permissions";


export class BoardService extends BoardServiceBase {
    async createBoard(request: CreateBoardRequest, client: Client):Promise<CreateBoardResponse> {
        try{
            const boardID = randomUUID();
            const channelID = getChannelId();
            const boardName = request.boardName;
            if (!boardName || boardName.trim() === "") {
                throw new Error("Board name is required");
            }
            const now = Date.now();
            const stmt = db.prepare('INSERT INTO board (boardID, channelID, boardName, createdAt, updatedAt, createdBy) VALUES (?,?,?,?,?,?)');
            stmt.run(boardID, channelID, boardName, now, now, client.userId);
            return{boardID};
        } catch(error) {
            console.error("createBoard error:", error);
            throw new Error("Could not generate board");
        }
    }
    async listBoard(request: ListBoardsRequest, client: Client):Promise<ListBoardsResponse> {
        try{
            const channelID = getChannelId();
            const stmt = db.prepare('SELECT * FROM board where channelID = ?');
            const rows = stmt.all(channelID) as Array<Board & { createdBy: string | null }>;
            const admin = await isCommunityAdmin(client);
            const boards: Board[] = rows.map(row => ({
                ...(row as Board),
                canDelete: admin || row.createdBy === client.userId,
            }));
            return {boards };
        } catch{
            throw new Error("Unable to retrieve board list")
        }
    }
    async deleteBoard(request: DeleteBoardRequest, client: Client):Promise<void>{
        const boardID = request.boardID;
        const board = db.prepare('SELECT createdBy FROM board WHERE boardID = ?').get(boardID) as { createdBy: string | null } | undefined;
        if (!board) return;
        await assertCanDelete(client, board.createdBy, "board");
        try{
            const stmt = db.prepare('DELETE FROM board where boardID = ?');
            stmt.run(boardID);
        } catch {
            throw new Error("Unable to delete the board");
        }
    }
}

export const boardService = new BoardService();