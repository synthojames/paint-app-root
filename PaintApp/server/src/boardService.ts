import { Client } from "@rootsdk/server-app";
import { ListBoardsRequest, CreateBoardRequest, DeleteBoardRequest, ListBoardsResponse, CreateBoardResponse, Board} from "@paintapp/gen-shared";
import { BoardServiceBase } from "@paintapp/gen-server";
import { randomUUID } from 'crypto';
import db from "./database";


export class BoardService extends BoardServiceBase {
    async createBoard(request: CreateBoardRequest, client: Client):Promise<CreateBoardResponse> {
        try{
            const boardID = randomUUID();
            const channelID = request.channelID
            const boardName = request.boardName;
            const now = Date.now();
            const stmt = db.prepare('INSERT INTO board (boardID, channelID, boardName, createdAt, updatedAt) VALUES (?,?,?,?,?)');
            stmt.run(boardID, channelID, boardName, now, now);
            return{boardID};
        } catch {
            throw new Error("Could not generate board");
        }
    }
    async listBoard(request: ListBoardsRequest, client: Client):Promise<ListBoardsResponse> {
        try{
            const boards: Board[] = [];
            const channelID = request.channelID;
            const stmt = db.prepare('SELECT * FROM board where channelID = ?');
            const rows = stmt.all(channelID);
            for(const row of rows){
                boards.push(row as Board);
            }
            return {boards };
        } catch{
            throw new Error("Unable to retrieve board list")
        }
    }
    async deleteBoard(request: DeleteBoardRequest, client: Client):Promise<void>{
        try{
            const boardID = request.boardID
            const stmt = db.prepare('DELETE FROM board where boardID = ?');
            stmt.run(boardID);
        } catch {
            throw new Error("Unable to delete the board");
        }
    }
}

export const boardService = new BoardService();