import { Client } from "@rootsdk/server-app";
import { ListBoardsRequest, CreateBoardRequest, DeleteBoardRequest, ListBoardsResponse, CreateBoardResponse } from "@paintapp/gen-shared";
import { BoardServiceBase } from "@paintapp/gen-server";
export declare class BoardService extends BoardServiceBase {
    createBoard(request: CreateBoardRequest, client: Client): Promise<CreateBoardResponse>;
    listBoard(request: ListBoardsRequest, client: Client): Promise<ListBoardsResponse>;
    deleteBoard(request: DeleteBoardRequest, client: Client): Promise<void>;
}
export declare const boardService: BoardService;
