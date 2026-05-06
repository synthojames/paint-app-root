import { Client } from "@rootsdk/server-app";
import { ListPagesRequest, ListPagesResponse, CreatePageRequest, CreatePageResponse, DeletePageRequest, GetPageOperationsRequest, GetPageOperationsResponse, Page} from "@paintapp/gen-shared";
import { PageServiceBase } from "@paintapp/gen-server";

export class PageService extends PageServiceBase {
    async createPage(request: CreatePageRequest, client: Client):Promise<CreatePageResponse> {
        throw new Error ("Not implemented");
    }
    async listPages(request: ListPagesRequest, client: Client):Promise<ListPagesResponse> {
        throw new Error ("Not Implemented");
    }
    async deletePage(request: DeletePageRequest, client: Client):Promise<void>{
        throw new Error ("Not Implemented");
    }
    async getPageOperations(request: GetPageOperationsRequest, client: Client): Promise<GetPageOperationsResponse> {
        throw new Error("Not Implemented");
    }
}

export const pageService = new PageService();