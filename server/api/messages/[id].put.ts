import { getDb, findById, now, toJson, parseJson } from "~/server/utils/db";
import { success, error, requireAuth } from "~/server/utils/response";

interface DbMessage {
    id: string;
    content: string;
    images: string;
    isPrivate: number;
    isPinned: number;
    likes: number;
    userId: string;
    createdAt: string;
    updatedAt: string;
}

interface DbReply {
    id: string;
    content: string;
    messageId: string;
    userId: string;
    createdAt: string;
}

interface DbUser {
    id: string;
    accountId: string;
    username: string;
    nickname: string;
    avatar: string | null;
}

export default defineEventHandler(async (event) => {
    requireAuth(event);

    const id = getRouterParam(event, "id");
    if (!id) {
        return error("INVALID_PARAMS", "无效的ID", 400);
    }

    const body = await readBody(event);
    const { content, images, isPrivate, isPinned, likes } = body;

    const message = findById<DbMessage>("messages", id);

    if (!message) {
        return error("NOT_FOUND", "留言不存在", 404);
    }

    const db = getDb();
    const timestamp = now();

    db.prepare(
        `
    UPDATE messages SET
      content = ?,
      images = ?,
      isPrivate = ?,
      isPinned = ?,
      likes = ?,
      updatedAt = ?
    WHERE id = ?
  `
    ).run(
        content !== undefined ? content.trim() : message.content,
        images !== undefined ? toJson(images) : message.images,
        isPrivate !== undefined ? (isPrivate ? 1 : 0) : message.isPrivate,
        isPinned !== undefined ? (isPinned ? 1 : 0) : message.isPinned,
        likes !== undefined ? likes : message.likes,
        timestamp,
        id
    );

    const updated = findById<DbMessage>("messages", id)!;
    const user = findById<DbUser>("users", updated.userId);

    // 获取回复
    const replies = db
        .prepare(
            "SELECT * FROM replies WHERE messageId = ? ORDER BY createdAt ASC"
        )
        .all(id) as DbReply[];
    const repliesWithUser = replies.map((reply) => {
        const replyUser = findById<DbUser>("users", reply.userId);
        return {
            ...reply,
            user: replyUser
                ? {
                      id: replyUser.id,
                      accountId: replyUser.accountId,
                      username: replyUser.username,
                      nickname: replyUser.nickname,
                      avatar: replyUser.avatar
                  }
                : null
        };
    });

    return success(
        {
            ...updated,
            images: parseJson(updated.images, []),
            isPrivate: !!updated.isPrivate,
            isPinned: !!updated.isPinned,
            user: user
                ? {
                      id: user.id,
                      accountId: user.accountId,
                      username: user.username,
                      nickname: user.nickname,
                      avatar: user.avatar
                  }
                : null,
            replies: repliesWithUser
        },
        "更新成功"
    );
});
