import { Client } from "@rootsdk/server-app";
import { ListPagesRequest, ListPagesResponse, CreatePageRequest, CreatePageResponse, DeletePageRequest, GetPageOperationsRequest, GetPageOperationsResponse, Page, DrawOperation, CreateSnapshotRequest, CreateSnapshotResponse} from "@paintapp/gen-shared";
import { PageServiceBase } from "@paintapp/gen-server";
import { randomUUID } from 'crypto';
import db from "./database";
import { snapshotService } from "./snapshotService";
import { isCommunityAdmin, assertCanDelete } from "./permissions";

export class PageService extends PageServiceBase {
    async createPage(request: CreatePageRequest, client: Client):Promise<CreatePageResponse> {
        try{
            const pageID = randomUUID();
            const boardID = request.boardID;
            const pageName = request.pageName;
            const now = Date.now();
            const orderRow = db.prepare('SELECT MAX(pageOrder) as maxOrder FROM page WHERE boardID = ?').get(boardID) as any;
            const pageOrder = (orderRow?.maxOrder ?? -1) + 1;
            const stmt = db.prepare('INSERT INTO page (pageID, boardID, pageName, pageOrder, createdAt, createdBy) VALUES (?, ?, ?, ?, ?, ?)');
            stmt.run(pageID, boardID, pageName, pageOrder, now, client.userId);
            return {pageID};
        } catch {
            throw new Error ("Could not create new page");
        }
    }
    async listPages(request: ListPagesRequest, client: Client):Promise<ListPagesResponse> {
        try{
            const boardID = request.boardID;
            const stmt = db.prepare('SELECT * from page where boardID = ?')
            const rows = stmt.all(boardID) as Array<Page & { createdBy: string | null }>;
            const admin = await isCommunityAdmin(client);
            const pages: Page[] = rows.map(row => ({
                ...(row as Page),
                canDelete: admin || row.createdBy === client.userId,
            }));
            return {pages};
        } catch {
            throw new Error ("Could not list all pages");
        }
    }
    async deletePage(request: DeletePageRequest, client: Client):Promise<void>{
        const pageID = request.pageID;
        const page = db.prepare('SELECT createdBy FROM page WHERE pageID = ?').get(pageID) as { createdBy: string | null } | undefined;
        if (!page) return;
        await assertCanDelete(client, page.createdBy, "page");
        try{
            // Delete snapshots first (foreign key constraint)
            snapshotService.deletePageSnapshots(pageID);
            // Delete operations
            db.prepare('DELETE FROM drawOperation WHERE pageID = ?').run(pageID);
            // Delete page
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

            // Get the most recent snapshot if it exists
            const snapshotData = snapshotService.getLatestSnapshot(pageID);

            // Get operations (all remaining operations after snapshot consolidation)
            const stmt = db.prepare('SELECT * FROM drawOperation WHERE pageID = ? ORDER BY timestamp ASC');
            const rows = stmt.all(pageID);
            for(const row of rows){
                drawOperations.push(row as DrawOperation)
            }

            // Build response with optional snapshot
            const response: GetPageOperationsResponse = {
                drawOperations
            };

            if (snapshotData) {
                response.snapshot = {
                    snapshotID: snapshotData.snapshotID,
                    pageID: pageID,
                    imageData: new Uint8Array(snapshotData.imageData),
                    createdAt: BigInt(snapshotData.createdAt),
                    operationCount: snapshotData.operationCount
                };
            }

            return response;
        } catch (error) {
            console.error("getPageOperations error:", error);
            throw new Error ("Could not list draw operations");
        }
    }

    async createSnapshot(request: CreateSnapshotRequest, client: Client): Promise<CreateSnapshotResponse> {
        try {
            const result = await snapshotService.createSnapshot(request.pageID);
            return {
                snapshotID: result.snapshotID,
                operationsConsolidated: result.operationsConsolidated
            };
        } catch (error) {
            console.error("createSnapshot error:", error);
            throw new Error("Could not create snapshot");
        }
    }
}

export const pageService = new PageService();