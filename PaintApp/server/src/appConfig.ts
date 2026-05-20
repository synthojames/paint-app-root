let appChannelId: string = "";

export function setChannelId(id: string) {
    appChannelId = id;
}

export function getChannelId(): string {
    return appChannelId;
}