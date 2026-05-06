import { Client } from "@rootsdk/server-app";
import { ListBoardsRequest, CreateBoardRequest, DeleteBoardRequest, ListBoardsResponse, CreateBoardResponse} from "@paintapp/gen-shared";
import { BoardServiceBase } from "@paintapp/gen-server";

export class BoardService extends BoardServiceBase {
    async createBoard(request: CreateBoardRequest, client: Client):Promise<CreateBoardResponse> {
        throw new Error("Not Implemented");
    }
    async listBoard(request: ListBoardsRequest, client: Client):Promise<ListBoardsResponse> {
        throw new Error("Not Implemented");
    }
    async deleteBoard(request: DeleteBoardRequest, client: Client):Promise<void>{
        throw new Error("Not Implemented");
    }
}

export const boardService = new BoardService();