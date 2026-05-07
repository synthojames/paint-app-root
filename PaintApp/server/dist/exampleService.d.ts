import { Client } from "@rootsdk/server-app";
import { EchoRequest, EchoResponse } from "@paintapp/gen-shared";
import { EchoServiceBase } from "@paintapp/gen-server";
export declare class EchoService extends EchoServiceBase {
    echo(request: EchoRequest, client: Client): Promise<EchoResponse>;
}
export declare const echoService: EchoService;
