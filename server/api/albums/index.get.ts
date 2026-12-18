import { getDb, findById } from "~/server/utils/db";
import { success } from "~/server/utils/response";

interface DbAlbum {
    id: string;
    name: string;
    description: string | null;
    cover: string | null;
    icon: string;
    sortOrder: number;
    userId: string;
    createdAt: string;
    updatedAt: string;
}

interface DbUser {
    id: string;
    accountId: string;
    nickname: string;
    avatar: string | null;
}

export default defineEventHandler(async () => {
    const db = getDb();

    // 获取所有相册
    const albums = db
        .prepare(
            `
    SELECT * FROM albums ORDER BY sortOrder ASC, createdAt DESC
  `
        )
        .all() as DbAlbum[];

    // 获取每个相册的照片数量
    const result = albums.map((album) => {
        const photoCount = db
            .prepare("SELECT COUNT(*) as count FROM photos WHERE albumId = ?")
            .get(album.id) as { count: number };
        const user = findById<DbUser>("users", album.userId);

        // 如果没有封面，取该相册第一张照片作为封面
        let cover = album.cover;
        if (!cover) {
            const firstPhoto = db
                .prepare(
                    "SELECT url FROM photos WHERE albumId = ? ORDER BY createdAt DESC LIMIT 1"
                )
                .get(album.id) as { url: string } | undefined;
            cover = firstPhoto?.url || null;
        }

        return {
            ...album,
            cover,
            photoCount: photoCount.count,
            user: user
                ? {
                      id: user.id,
                      accountId: user.accountId,
                      nickname: user.nickname,
                      avatar: user.avatar
                  }
                : null
        };
    });

    return success(result);
});
