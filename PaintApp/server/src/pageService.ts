import { Client } from "@rootsdk/server-app";
import { ListPagesRequest, ListPagesResponse, CreatePageRequest, CreatePageResponse, DeletePageRequest, GetPageOperationsRequest, GetPageOperationsResponse, Page, DrawOperation} from "@paintapp/gen-shared";
import { PageServiceBase } from "@paintapp/gen-server";
import { randomUUID } from 'crypto';
import db from "./database";

export class PageService extends PageServiceBase {
    async createPage(request: CreatePageRequest, client: Client):Promise<CreatePageResponse> {
        try{
            const pageID = randomUUID();
            const boardID = request.boardID;
            const pageName = request.pageName;
            const now = Date.now();
            const orderRow = db.prepare('SELECT MAX(pageOrder) as maxOrder FROM page WHERE boardID = ?').get(boardID) as any;
            const pageOrder = (orderRow?.maxOrder ?? -1) + 1;
            const stmt = db.prepare('INSERT INTO page (pageID, boardID, pageName, pageOrder, createdAt) VALUES (?, ?, ?, ?, ?)');
            stmt.run(pageID, boardID, pageName, pageOrder, now);
            return {pageID};
        } catch {
            throw new Error ("Could not create new page");
        }
    }
    async listPages(request: ListPagesRequest, client: Client):Promise<ListPagesResponse> {
        try{
            const pages: Page[] = [];
            const boardID = request.boardID;
            const stmt = db.prepare('SELECT * from page where boardID = ?')
            const rows = stmt.all(boardID);
            for(const row of rows){
                pages.push(row as Page);
            }
            return {pages};
        } catch {
            throw new Error ("Could not list all pages");
        }
    }
    async deletePage(request: DeletePageRequest, client: Client):Promise<void>{
        try{
            const pageID = request.pageID;
            const stmt = db.prepare('DELETE FROM page where pageID = ?');
            stmt.run(pageID);
        } catch {
            throw new Error ("Could not delete page");
        }
    }
    async getPageOperations(request: GetPageOperationsRequest, client: Client): Promise<GetPageOperationsResponse> {
        try{
            const drawOperations: DrawOperation[] = [];
            const pageID = request.pageID;
            const stmt = db.prepare('SELECT * FROM drawOperation WHERE pageID = ? ORDER BY timestamp ASC LIMIT 10000');
            const rows = stmt.all(pageID);
            for(const row of rows){
                drawOperations.push(row as DrawOperation)
            }
            return {drawOperations};
        } catch (error) {
            console.error("getPageOperations error:", error);
            throw new Error ("Could not list draw operations");
        }
    }
}

export const pageService = new PageService();