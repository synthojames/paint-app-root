import { rootServer, Client } from "@rootsdk/server-app";

export async function isCommunityAdmin(client: Pick<Client, "userId">): Promise<boolean> {
    const member = await rootServer.community.communityMembers.get({ userId: client.userId });
    const memberRoleIds = member.communityRoleIds ?? [];
    if (memberRoleIds.length === 0) return false;
    const roles = await rootServer.community.communityRoles.list();
    const adminRoleIds = new Set(roles.filter(r => r.communityPermission.communityFullControl).map(r => r.id));
    return memberRoleIds.some(id => adminRoleIds.has(id));
}

export async function assertCanDelete(client: Client, createdBy: string | null | undefined, resourceLabel: string): Promise<void> {
    if (createdBy && createdBy === client.userId) return;
    if (await isCommunityAdmin(client)) return;
    throw new Error(`You do not have permission to delete this ${resourceLabel}.`);
}
