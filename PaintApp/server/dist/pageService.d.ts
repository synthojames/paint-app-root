import { Client } from "@rootsdk/server-app";
import { ListPagesRequest, ListPagesResponse, CreatePageRequest, CreatePageResponse, DeletePageRequest, GetPageOperationsRequest, GetPageOperationsResponse } from "@paintapp/gen-shared";
import { PageServiceBase } from "@paintapp/gen-server";
export declare class PageService extends PageServiceBase {
    createPage(request: CreatePageRequest, client: Client): Promise<CreatePageResponse>;
    listPages(request: ListPagesRequest, client: Client): Promise<ListPagesResponse>;
    deletePage(request: DeletePageRequest, client: Client): Promise<void>;
    getPageOperations(request: GetPageOperationsRequest, client: Client): Promise<GetPageOperationsResponse>;
}
export declare const pageService: PageService;
