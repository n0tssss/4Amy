import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import { existsSync, mkdirSync } from "fs";
import { join } from "path";

/*
 * ==================== 数据库迁移策略说明 ====================
 *
 * 本项目使用 SQLite 数据库，采用"渐进式迁移"策略确保数据安全：
 *
 * 1. 【表结构创建】使用 CREATE TABLE IF NOT EXISTS
 *    - 表只在不存在时创建，已有表不会被覆盖
 *    - 已有数据完全保留
 *
 * 2. 【添加新字段】使用 ALTER TABLE ... ADD COLUMN
 *    - 包裹在 try-catch 中，字段已存在则跳过
 *    - 新字段自动获得 DEFAULT 值
 *    - 示例：try { db.exec('ALTER TABLE xxx ADD COLUMN xxx') } catch {}
 *
 * 3. 【初始化内置数据】检查表是否为空再插入
 *    - 示例：if (count === 0) 插入内置数据
 *    - 已有数据的表不会重复插入
 *
 * 4. 【复杂迁移】重建表的方式（谨慎使用）
 *    - 创建新表 -> 迁移数据 -> 删除旧表 -> 重命名
 *    - 需要处理好事务和错误
 *
 * 5. 【字段类型变更】SQLite 不支持直接修改字段类型
 *    - 需要通过重建表实现
 *    - 建议：设计时考虑字段扩展性
 *
 * 注意事项：
 * - 永远不要使用 DROP TABLE（除非重建表流程中）
 * - 添加字段时始终设置 DEFAULT 值
 * - 迁移代码会在每次启动时执行，需要幂等（可重复执行）
 * - 生产环境建议定期备份 data/app.db 文件
 *
 * 个人部署只使用一个数据库：data/app.db。
 * 从旧部署迁移时，应先停止服务，再将个人站的 app.db 与 uploads 一起备份。
 */

// ==================== 数据库实例 ====================
let db: Database.Database | null = null;

/**
 * 初始化默认数据库（仅在启动时调用）
 */
export function getDb(): Database.Database {
    if (!db) {
        const dataDir = join(process.cwd(), "data");
        const dbPath = join(dataDir, "app.db");

        if (!existsSync(dataDir)) {
            mkdirSync(dataDir, { recursive: true });
        }

        db = new Database(dbPath);
        db.pragma("journal_mode = WAL");
        try {
            db.transaction(() => {
                initTables(db!);
                initDefaultData(db!);
            })();
        } catch (error) {
            db.close();
            db = null;
            throw error;
        }
    }
    return db;
}

/**
 * 初始化表结构
 * 
 * ==================== 数据库表结构说明 ====================
 * 
 * 【用户系统】
 * - users: 用户账号表
 * 
 * 【内容模块】
 * - diaries: 日记/文章表
 * - diary_categories: 日记分类表
 * - diary_comments: 日记评论表（旧，已废弃）
 * - diary_likes: 日记点赞表（旧，已迁移到 likes）
 * - messages: 留言板消息表
 * - replies: 留言回复表
 * - announcements: 公告表
 * - announcement_categories: 公告分类表
 * 
 * 【相册模块】
 * - albums: 相册表
 * - photos: 照片表
 * 
 * 【小厨房模块】
 * - recipes: 菜谱表
 * - recipe_categories: 菜谱分类表
 * - orders: 点餐订单表
 * 
 * 【愿望清单模块】
 * - wishes: 愿望/心愿表
 * - wish_categories: 愿望分类表
 * - todos: 待办事项表
 * - places: 想去的地方表
 * 
 * 【纪念日模块】
 * - anniversaries: 纪念日表
 * 
 * 【互动模块】
 * - moods: 心情动态表
 * - comments: 统一评论表（支持多种内容类型）
 * - likes: 统一点赞表（支持多种内容类型）
 * - comment_likes: 评论点赞表（旧，已迁移到 likes）
 * - reply_likes: 回复点赞表（旧，已迁移到 likes）
 * - message_likes: 留言点赞表（旧，已迁移到 likes）
 * 
 * 【系统模块】
 * - settings: 系统设置表（键值对存储）
 * - rate_limits: IP 速率限制记录表
 * - ip_bans: IP 封禁表
 */
function initTables(db: Database.Database) {
    // ==================== 用户表 ====================
    // 存储系统用户信息，目前主要是小金毛和小白两个账号
    db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,              -- 用户唯一ID (UUID)
      accountId TEXT NOT NULL,          -- 账号标识 (golden/white)，用于区分用户身份
      username TEXT NOT NULL UNIQUE,    -- 登录用户名
      nickname TEXT NOT NULL,           -- 显示昵称
      avatar TEXT,                      -- 头像URL
      password TEXT NOT NULL,           -- 加密后的密码 (bcrypt)
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // ==================== 待办事项表 ====================
    // 存储日常待办任务，支持优先级、截止日期、指派人等
    db.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id TEXT PRIMARY KEY,              -- 待办唯一ID (UUID)
      title TEXT NOT NULL,              -- 待办标题
      description TEXT,                 -- 详细描述
      priority INTEGER DEFAULT 0,       -- 优先级 (0=普通, 1=重要, 2=紧急)
      status TEXT DEFAULT 'pending',    -- 状态 (pending=待完成, completed=已完成)
      dueDate TEXT,                     -- 截止日期 (ISO 8601)
      completedAt TEXT,                 -- 完成时间 (ISO 8601)
      completedNote TEXT,               -- 完成备注
      tags TEXT DEFAULT '[]',           -- 标签 (JSON数组)
      assignee TEXT,                    -- 指派给谁 (accountId: golden/white)
      userId TEXT NOT NULL,             -- 创建者用户ID
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // ==================== 想去的地方表 ====================
    // 存储想去的地方/旅行计划，支持打卡记录
    db.exec(`
    CREATE TABLE IF NOT EXISTS places (
      id TEXT PRIMARY KEY,              -- 地点唯一ID (UUID)
      name TEXT NOT NULL,               -- 地点名称
      description TEXT,                 -- 描述/介绍
      category TEXT DEFAULT 'other',    -- 分类 (travel/food/movie/sport等)
      image TEXT,                       -- 封面图片URL
      location TEXT,                    -- 详细地址/位置
      status TEXT DEFAULT 'want',       -- 状态 (want=想去, visited=已去过)
      plannedDate TEXT,                 -- 计划去的日期
      visitedAt TEXT,                   -- 实际去的时间
      review TEXT,                      -- 去过后的评价/感想
      rating INTEGER,                   -- 评分 (1-5星)
      photos TEXT DEFAULT '[]',         -- 打卡照片 (JSON数组)
      userId TEXT NOT NULL,             -- 创建者用户ID
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // ==================== 愿望分类表 ====================
    // 存储愿望清单的分类，支持自定义图标和颜色
    db.exec(`
    CREATE TABLE IF NOT EXISTS wish_categories (
      id TEXT PRIMARY KEY,              -- 分类唯一ID (内置分类用固定ID如travel/food)
      name TEXT NOT NULL,               -- 分类名称
      icon TEXT DEFAULT '📌',           -- 分类图标 (emoji)
      color TEXT DEFAULT 'pink',        -- 分类颜色 (pink/blue/yellow/mint/purple)
      sortOrder INTEGER DEFAULT 0,      -- 排序顺序 (数字越小越靠前)
      isBuiltin INTEGER DEFAULT 0,      -- 是否内置分类 (1=内置不可删除, 0=自定义)
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // 初始化内置分类（只在表为空时插入）
    const categoryCount = db
        .prepare("SELECT COUNT(*) as count FROM wish_categories")
        .get() as { count: number };
    if (categoryCount.count === 0) {
        const builtinCategories = [
            { id: "travel", name: "旅行", icon: "✈️", color: "blue" },
            { id: "food", name: "美食", icon: "🍜", color: "yellow" },
            { id: "movie", name: "电影", icon: "🎬", color: "purple" },
            { id: "sport", name: "运动", icon: "🏃", color: "mint" },
            { id: "life", name: "生活", icon: "🏠", color: "pink" },
            { id: "growth", name: "成长", icon: "📚", color: "blue" },
            { id: "romance", name: "浪漫", icon: "💕", color: "pink" },
            { id: "other", name: "其他", icon: "📌", color: "yellow" }
        ];
        const timestamp = new Date().toISOString();
        const stmt = db.prepare(`
      INSERT INTO wish_categories (id, name, icon, color, sortOrder, isBuiltin, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?)
    `);
        builtinCategories.forEach((cat, index) => {
            stmt.run(
                cat.id,
                cat.name,
                cat.icon,
                cat.color,
                index,
                timestamp,
                timestamp
            );
        });
    }

    // ==================== 愿望清单表 ====================
    // 存储愿望/心愿，支持里程碑标记
    db.exec(`
    CREATE TABLE IF NOT EXISTS wishes (
      id TEXT PRIMARY KEY,              -- 愿望唯一ID (UUID)
      title TEXT NOT NULL,              -- 愿望标题
      description TEXT,                 -- 详细描述
      category TEXT,                    -- 分类名称 (旧字段，兼容用)
      categoryId TEXT,                  -- 分类ID (关联 wish_categories)
      isMilestone INTEGER DEFAULT 0,    -- 是否里程碑 (1=是, 0=否)
      priority INTEGER DEFAULT 0,       -- 优先级 (0=普通, 1=重要, 2=紧急)
      status TEXT DEFAULT 'pending',    -- 状态 (pending=进行中, completed=已完成)
      targetDate TEXT,                  -- 目标完成日期
      completedAt TEXT,                 -- 实际完成时间
      completedNote TEXT,               -- 完成感想/备注
      image TEXT,                       -- 愿望图片URL
      userId TEXT NOT NULL,             -- 创建者用户ID
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // 迁移：添加 categoryId 字段
    try {
        db.exec(`ALTER TABLE wishes ADD COLUMN categoryId TEXT`);
    } catch {
        /* 列已存在 */
    }

    // ==================== 菜谱分类表 ====================
    // 存储小厨房菜谱的分类
    db.exec(`
    CREATE TABLE IF NOT EXISTS recipe_categories (
      id TEXT PRIMARY KEY,              -- 分类唯一ID (内置分类用固定ID如main/dessert)
      name TEXT NOT NULL,               -- 分类名称 (如：正餐、甜点、饮品)
      icon TEXT DEFAULT '🍽️',          -- 分类图标 (emoji)
      color TEXT DEFAULT 'pink',        -- 分类颜色
      sortOrder INTEGER DEFAULT 0,      -- 排序顺序
      isBuiltin INTEGER DEFAULT 0,      -- 是否内置分类 (1=内置, 0=自定义)
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // 初始化内置食谱分类（只在表为空时插入）
    const recipeCategoryCount = db
        .prepare("SELECT COUNT(*) as count FROM recipe_categories")
        .get() as { count: number };
    if (recipeCategoryCount.count === 0) {
        const builtinRecipeCategories = [
            { id: "main", name: "正餐", icon: "🍚", color: "yellow" },
            { id: "dessert", name: "甜点", icon: "🍰", color: "pink" },
            { id: "drink", name: "饮品", icon: "🥤", color: "blue" },
            { id: "snack", name: "小吃", icon: "🍿", color: "yellow" },
            { id: "soup", name: "汤羹", icon: "🍲", color: "mint" },
            { id: "fruit", name: "水果", icon: "🍎", color: "pink" },
            { id: "cold", name: "凉菜", icon: "🥗", color: "mint" },
            { id: "noodle", name: "面食", icon: "🍜", color: "yellow" }
        ];
        const timestamp = new Date().toISOString();
        const stmt = db.prepare(`
      INSERT INTO recipe_categories (id, name, icon, color, sortOrder, isBuiltin, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?)
    `);
        builtinRecipeCategories.forEach((cat, index) => {
            stmt.run(
                cat.id,
                cat.name,
                cat.icon,
                cat.color,
                index,
                timestamp,
                timestamp
            );
        });
    }

    // ==================== 菜谱表 ====================
    // 存储小厨房的菜谱信息
    db.exec(`
    CREATE TABLE IF NOT EXISTS recipes (
      id TEXT PRIMARY KEY,              -- 菜谱唯一ID (UUID)
      name TEXT NOT NULL,               -- 菜名
      description TEXT,                 -- 菜品描述
      category TEXT DEFAULT 'other',    -- 分类名称 (旧字段，兼容用)
      categoryId TEXT,                  -- 分类ID (关联 recipe_categories)
      difficulty INTEGER DEFAULT 1,     -- 难度等级 (1-5星)
      cookTime INTEGER,                 -- 烹饪时间 (分钟)
      taste TEXT DEFAULT '[]',          -- 口味标签 (JSON数组，如["辣","咸"])
      ingredients TEXT DEFAULT '[]',    -- 食材列表 (JSON数组)
      steps TEXT DEFAULT '[]',          -- 烹饪步骤 (JSON数组)
      image TEXT,                       -- 封面图片URL (旧字段)
      images TEXT DEFAULT '[]',         -- 菜品图片 (JSON数组，支持多图)
      rating INTEGER,                   -- 评分 (1-5星)
      notes TEXT,                       -- 烹饪笔记/小贴士
      userId TEXT NOT NULL,             -- 创建者用户ID
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // 迁移：为 recipes 表添加新字段
    try {
        db.exec(`ALTER TABLE recipes ADD COLUMN categoryId TEXT`);
    } catch {
        /* 列已存在 */
    }
    try {
        db.exec(`ALTER TABLE recipes ADD COLUMN taste TEXT DEFAULT '[]'`);
    } catch {
        /* 列已存在 */
    }
    try {
        db.exec(`ALTER TABLE recipes ADD COLUMN images TEXT DEFAULT '[]'`);
    } catch {
        /* 列已存在 */
    }

    // 迁移现有 image 数据到 images
    try {
        const recipesWithImage = db
            .prepare(
                "SELECT id, image FROM recipes WHERE image IS NOT NULL AND image != '' AND (images IS NULL OR images = '[]')"
            )
            .all() as { id: string; image: string }[];
        for (const recipe of recipesWithImage) {
            db.prepare("UPDATE recipes SET images = ? WHERE id = ?").run(
                JSON.stringify([recipe.image]),
                recipe.id
            );
        }
    } catch {
        /* 迁移失败不影响启动 */
    }

    // ==================== 点餐订单表 ====================
    // 存储小厨房的点餐记录，支持评价功能
    db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,              -- 订单唯一ID (UUID)
      items TEXT DEFAULT '[]',          -- 点餐菜品 (JSON数组，包含recipeId和quantity)
      note TEXT,                        -- 订单备注 (如：少油少盐)
      status TEXT DEFAULT 'pending',    -- 订单状态 (pending=待做, cooking=制作中, completed=已完成)
      totalPrice REAL DEFAULT 0,        -- 总价 (预留字段)
      orderedAt TEXT,                   -- 下单时间
      completedAt TEXT,                 -- 完成时间 (开饭时间)
      rating INTEGER,                   -- 评分 (1-5星)
      review TEXT,                      -- 评价文字
      userId TEXT NOT NULL,             -- 下单用户ID
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // 迁移：为 orders 表添加扩展字段
    try {
        db.exec(`ALTER TABLE orders ADD COLUMN rating INTEGER`);      // 评分 (1-5星)
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE orders ADD COLUMN review TEXT`);         // 评价文字
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE orders ADD COLUMN photos TEXT DEFAULT '[]'`);  // 评价照片 (JSON数组)
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE orders ADD COLUMN chefId TEXT`);         // 大厨用户ID (点击开饭的人)
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE orders ADD COLUMN reviewerId TEXT`);     // 评价人用户ID (写评价的人)
    } catch { /* 列已存在 */ }

    // ==================== 留言板消息表 ====================
    // 存储留言板的消息，支持登录用户和访客留言
    db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,              -- 留言唯一ID (UUID)
      content TEXT NOT NULL,            -- 留言内容
      images TEXT DEFAULT '[]',         -- 附带图片 (JSON数组)
      mood TEXT,                        -- 心情标签
      isPrivate INTEGER DEFAULT 0,      -- 是否私密 (1=仅自己可见, 0=公开)
      isPinned INTEGER DEFAULT 0,       -- 是否置顶 (1=置顶, 0=普通)
      likes INTEGER DEFAULT 0,          -- 点赞数 (冗余字段，加速查询)
      userId TEXT,                      -- 留言用户ID (登录用户才有)
      nickname TEXT,                    -- 访客昵称 (未登录时填写)
      qq TEXT,                          -- 访客QQ号 (用于获取头像)
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // 迁移：为已存在的 messages 表添加缺失的列
    try {
        db.exec(`ALTER TABLE messages ADD COLUMN images TEXT DEFAULT '[]'`);
    } catch {
        /* 列已存在 */
    }
    try {
        db.exec(`ALTER TABLE messages ADD COLUMN isPinned INTEGER DEFAULT 0`);
    } catch {
        /* 列已存在 */
    }
    try {
        db.exec(`ALTER TABLE messages ADD COLUMN likes INTEGER DEFAULT 0`);
    } catch {
        /* 列已存在 */
    }
    try {
        db.exec(`ALTER TABLE messages ADD COLUMN nickname TEXT`);
    } catch {
        /* 列已存在 */
    }
    try {
        db.exec(`ALTER TABLE messages ADD COLUMN qq TEXT`);
    } catch {
        /* 列已存在 */
    }

    // 迁移：移除 userId 的 NOT NULL 约束（SQLite 需要重建表）
    try {
        // 检查是否需要迁移（检查 userId 是否有 NOT NULL 约束）
        const tableInfo = db.prepare("PRAGMA table_info(messages)").all() as {
            name: string;
            notnull: number;
        }[];
        const userIdCol = tableInfo.find((c) => c.name === "userId");
        if (userIdCol && userIdCol.notnull === 1) {
            // 需要重建表
            db.exec(`
        CREATE TABLE IF NOT EXISTS messages_new (
          id TEXT PRIMARY KEY,
          content TEXT NOT NULL,
          images TEXT DEFAULT '[]',
          mood TEXT,
          isPrivate INTEGER DEFAULT 0,
          isPinned INTEGER DEFAULT 0,
          likes INTEGER DEFAULT 0,
          userId TEXT,
          nickname TEXT,
          qq TEXT,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL
        )
      `);
            db.exec(
                `INSERT INTO messages_new SELECT id, content, images, mood, isPrivate, isPinned, likes, userId, nickname, qq, createdAt, updatedAt FROM messages`
            );
            db.exec(`DROP TABLE messages`);
            db.exec(`ALTER TABLE messages_new RENAME TO messages`);
        }
    } catch (e) {
        console.error("迁移 messages 表失败:", e);
    }

    // ==================== 留言回复表 ====================
    // 存储留言板消息的回复，支持楼中楼
    db.exec(`
    CREATE TABLE IF NOT EXISTS replies (
      id TEXT PRIMARY KEY,              -- 回复唯一ID (UUID)
      content TEXT NOT NULL,            -- 回复内容
      messageId TEXT NOT NULL,          -- 所属留言ID (关联 messages)
      userId TEXT,                      -- 回复用户ID (登录用户才有)
      nickname TEXT,                    -- 访客昵称 (未登录时填写)
      qq TEXT,                          -- 访客QQ号 (用于获取头像)
      createdAt TEXT NOT NULL           -- 创建时间 (ISO 8601)
    )
  `);

    // 迁移：为 replies 表添加扩展字段
    try {
        db.exec(`ALTER TABLE replies ADD COLUMN nickname TEXT`);       // 访客昵称
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE replies ADD COLUMN qq TEXT`);             // 访客QQ号
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE replies ADD COLUMN likes INTEGER DEFAULT 0`);  // 点赞数
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE replies ADD COLUMN replyToId TEXT`);      // 回复目标ID (楼中楼)
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE replies ADD COLUMN replyToNickname TEXT`);// 回复目标昵称 (冗余字段)
    } catch { /* 列已存在 */ }

    // ==================== 相册表 ====================
    // 存储相册信息，用于组织照片
    db.exec(`
    CREATE TABLE IF NOT EXISTS albums (
      id TEXT PRIMARY KEY,              -- 相册唯一ID (UUID)
      name TEXT NOT NULL,               -- 相册名称
      description TEXT,                 -- 相册描述
      cover TEXT,                       -- 封面图片URL
      icon TEXT DEFAULT '📁',           -- 相册图标 (emoji)
      sortOrder INTEGER DEFAULT 0,      -- 排序顺序
      userId TEXT NOT NULL,             -- 创建者用户ID
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // ==================== 照片表 ====================
    // 存储照片信息，支持 EXIF 数据和分类管理
    db.exec(`
    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,              -- 照片唯一ID (UUID)
      url TEXT NOT NULL,                -- 照片原图URL
      thumbnail TEXT,                   -- 缩略图URL
      caption TEXT,                     -- 照片描述/标题
      takenAt TEXT,                     -- 拍摄时间 (从EXIF读取或手动设置)
      location TEXT,                    -- 拍摄地点
      tags TEXT DEFAULT '[]',           -- 标签 (JSON数组)
      album TEXT,                       -- 相册名称 (旧字段)
      albumId TEXT,                     -- 相册ID (关联 albums)
      userId TEXT NOT NULL,             -- 上传用户ID
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // 迁移：为已存在的 photos 表添加 albumId 列
    try {
        db.exec(`ALTER TABLE photos ADD COLUMN albumId TEXT`);
    } catch {
        /* 列已存在 */
    }

    // 迁移：为 photos 表添加 EXIF 相关字段（相机信息）
    try {
        db.exec(`ALTER TABLE photos ADD COLUMN cameraMake TEXT`);      // 相机品牌 (如 Canon, Sony)
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE photos ADD COLUMN cameraModel TEXT`);     // 相机型号 (如 EOS R5)
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE photos ADD COLUMN lensModel TEXT`);       // 镜头型号
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE photos ADD COLUMN aperture REAL`);        // 光圈值 (如 2.8)
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE photos ADD COLUMN shutterSpeed TEXT`);    // 快门速度 (如 1/250)
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE photos ADD COLUMN iso INTEGER`);          // ISO感光度 (如 100)
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE photos ADD COLUMN focalLength TEXT`);     // 焦距 (如 50mm)
    } catch { /* 列已存在 */ }
    // 迁移：为 photos 表添加互动统计字段
    try {
        db.exec(`ALTER TABLE photos ADD COLUMN likeCount INTEGER DEFAULT 0`);    // 点赞数
    } catch { /* 列已存在 */ }
    try {
        db.exec(`ALTER TABLE photos ADD COLUMN commentCount INTEGER DEFAULT 0`); // 评论数
    } catch { /* 列已存在 */ }

    // ==================== 纪念日表 ====================
    // 存储重要的纪念日，支持周年循环提醒
    db.exec(`
    CREATE TABLE IF NOT EXISTS anniversaries (
      id TEXT PRIMARY KEY,              -- 纪念日唯一ID (UUID)
      title TEXT NOT NULL,              -- 纪念日标题 (如：在一起)
      date TEXT NOT NULL,               -- 纪念日日期 (YYYY-MM-DD)
      type TEXT DEFAULT 'custom',       -- 类型 (birthday=生日, anniversary=周年, custom=自定义)
      icon TEXT DEFAULT '🎂',           -- 图标 (emoji)
      description TEXT,                 -- 描述/备注
      isRecurring INTEGER DEFAULT 1,    -- 是否每年重复 (1=是, 0=否)
      memories TEXT DEFAULT '[]',       -- 纪念回忆 (JSON数组，每年的回忆)
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // 迁移：添加 icon 字段
    try {
        db.exec(`ALTER TABLE anniversaries ADD COLUMN icon TEXT DEFAULT '🎂'`);
    } catch {
        // 字段已存在
    }

    // ==================== 心情动态表 ====================
    // 存储用户的心情状态记录
    db.exec(`
    CREATE TABLE IF NOT EXISTS moods (
      id TEXT PRIMARY KEY,              -- 心情唯一ID (UUID)
      type TEXT DEFAULT 'happy',        -- 心情类型 (happy/sad/angry/surprise等)
      content TEXT NOT NULL,            -- 心情内容/描述
      image TEXT,                       -- 配图URL
      userId TEXT NOT NULL,             -- 发布用户ID
      createdAt TEXT NOT NULL           -- 创建时间 (ISO 8601)
    )
  `);

    // ==================== 系统设置表 ====================
    // 键值对存储系统配置，如站点名称、常用食材等
    db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,             -- 设置项键名 (如 site_name, common_ingredients)
      value TEXT NOT NULL,              -- 设置项值 (可以是JSON字符串)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // ==================== 小事清单表 ====================
    db.exec(`
    CREATE TABLE IF NOT EXISTS bucket_items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'pending',
      completedAt TEXT,
      completedNote TEXT,
      completedPhotos TEXT DEFAULT '[]',
      sortOrder INTEGER DEFAULT 0,
      userId TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `);

    // ==================== 统一点赞表 ====================
    // 合并所有类型的点赞记录，支持登录用户和访客
    db.exec(`
    CREATE TABLE IF NOT EXISTS likes (
      id TEXT PRIMARY KEY,              -- 点赞记录ID (UUID)
      targetType TEXT NOT NULL,         -- 目标类型 (message/diary/comment/reply/photo)
      targetId TEXT NOT NULL,           -- 目标ID (对应类型的记录ID)
      userId TEXT,                      -- 点赞用户ID (登录用户才有)
      ip TEXT,                          -- 点赞者IP (访客点赞时记录，用于防重复)
      createdAt TEXT NOT NULL           -- 点赞时间 (ISO 8601)
    )
  `);

    // 创建索引优化查询
    try {
        db.exec(`CREATE INDEX IF NOT EXISTS idx_likes_target ON likes (targetType, targetId)`);
        db.exec(`CREATE INDEX IF NOT EXISTS idx_likes_user ON likes (targetType, targetId, userId)`);
        db.exec(`CREATE INDEX IF NOT EXISTS idx_likes_ip ON likes (targetType, targetId, ip)`);
    } catch { /* 索引已存在 */ }

    // ==================== 旧点赞表数据迁移 ====================
    migrateLikesToUnifiedTable(db);

    // ==================== 留言点赞表 (旧，已废弃) ====================
    // 已迁移到统一的 likes 表，保留用于兼容
    db.exec(`
    CREATE TABLE IF NOT EXISTS message_likes (
      id TEXT PRIMARY KEY,              -- 点赞记录ID
      messageId TEXT NOT NULL,          -- 留言ID
      userId TEXT,                      -- 点赞用户ID
      ip TEXT,                          -- 点赞者IP
      createdAt TEXT NOT NULL           -- 点赞时间
    )
  `);

    // 迁移：为 message_likes 添加 userId 字段
    try {
        db.exec(`ALTER TABLE message_likes ADD COLUMN userId TEXT`);
    } catch { /* 列已存在 */ }

    // ==================== IP 速率限制表 ====================
    // 记录 IP 的操作频率，用于防刷
    db.exec(`
    CREATE TABLE IF NOT EXISTS rate_limits (
      id TEXT PRIMARY KEY,              -- 记录ID (UUID)
      ip TEXT NOT NULL,                 -- IP地址
      action TEXT NOT NULL,             -- 操作类型 (如 message, comment)
      createdAt TEXT NOT NULL           -- 操作时间 (ISO 8601)
    )
  `);

    // ==================== IP 封禁表 ====================
    // 记录被封禁的 IP 地址
    db.exec(`
    CREATE TABLE IF NOT EXISTS ip_bans (
      ip TEXT PRIMARY KEY,              -- IP地址 (主键)
      reason TEXT,                      -- 封禁原因
      bannedUntil TEXT NOT NULL,        -- 封禁截止时间 (ISO 8601)
      createdAt TEXT NOT NULL           -- 封禁时间 (ISO 8601)
    )
  `);

    // ==================== 日记分类表 ====================
    // 存储日记的分类，支持公开/私密设置
    db.exec(`
    CREATE TABLE IF NOT EXISTS diary_categories (
      id TEXT PRIMARY KEY,              -- 分类ID (内置用固定ID如daily/grudge/secret)
      name TEXT NOT NULL,               -- 分类名称 (如：日常、记仇、秘密)
      icon TEXT DEFAULT '📝',           -- 分类图标 (emoji)
      color TEXT DEFAULT 'pink',        -- 分类颜色
      sortOrder INTEGER DEFAULT 0,      -- 排序顺序
      isPublic INTEGER DEFAULT 1,       -- 是否公开分类 (1=公开, 0=私密，私密分类下的日记不对外展示)
      userId TEXT NOT NULL,             -- 创建者ID (system=系统内置)
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);
  
    // 检查并添加 isPublic 字段（兼容旧数据库）
    try {
        db.exec(`ALTER TABLE diary_categories ADD COLUMN isPublic INTEGER DEFAULT 1`);
    } catch (e) {
        // 字段已存在，忽略错误
    }

    // 初始化默认日记分类
    const diaryCategoryCount = (
        db.prepare("SELECT COUNT(*) as count FROM diary_categories").get() as {
            count: number;
        }
    ).count;
    if (diaryCategoryCount === 0) {
        const defaultDiaryCategories = [
            { id: "daily", name: "日常", icon: "☀️", color: "yellow", isPublic: 1 },
            { id: "grudge", name: "记仇", icon: "😤", color: "pink", isPublic: 1 },
            { id: "secret", name: "秘密", icon: "🔒", color: "purple", isPublic: 0 }
        ];
        const timestamp = new Date().toISOString();
        const stmt = db.prepare(`
            INSERT INTO diary_categories (id, name, icon, color, sortOrder, isPublic, userId, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, 'system', ?, ?)
        `);
        defaultDiaryCategories.forEach((cat, index) => {
            stmt.run(
                cat.id,
                cat.name,
                cat.icon,
                cat.color,
                index,
                cat.isPublic,
                timestamp,
                timestamp
            );
        });
    }
    
    // 检查是否存在秘密分类（兼容旧数据库）
    const secretCategory = db.prepare("SELECT id FROM diary_categories WHERE id = 'secret'").get();
    if (!secretCategory) {
        const timestamp = new Date().toISOString();
        const maxOrder = db.prepare("SELECT MAX(sortOrder) as maxOrder FROM diary_categories").get() as { maxOrder: number | null };
        db.prepare(`
            INSERT INTO diary_categories (id, name, icon, color, sortOrder, isPublic, userId, createdAt, updatedAt)
            VALUES ('secret', '秘密', '🔒', 'purple', ?, 0, 'system', ?, ?)
        `).run((maxOrder.maxOrder || 0) + 1, timestamp, timestamp);
    }

    // ==================== 日记表 ====================
    // 存储日记/文章内容
    db.exec(`
    CREATE TABLE IF NOT EXISTS diaries (
      id TEXT PRIMARY KEY,              -- 日记唯一ID (UUID)
      title TEXT NOT NULL,              -- 日记标题
      content TEXT NOT NULL,            -- 日记内容 (Markdown格式)
      summary TEXT,                     -- 摘要 (用于列表展示)
      coverImage TEXT,                  -- 封面图片URL
      categoryId TEXT,                  -- 分类ID (关联 diary_categories)
      isPublic INTEGER DEFAULT 1,       -- 是否公开 (1=公开, 0=私密)
      isPinned INTEGER DEFAULT 0,       -- 是否置顶 (1=置顶, 0=普通)
      viewCount INTEGER DEFAULT 0,      -- 浏览次数
      likeCount INTEGER DEFAULT 0,      -- 点赞数 (冗余字段)
      userId TEXT NOT NULL,             -- 作者用户ID
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // ==================== 日记评论表 (旧，建议使用 comments) ====================
    // 存储日记的评论，建议使用统一评论表 comments
    db.exec(`
    CREATE TABLE IF NOT EXISTS diary_comments (
      id TEXT PRIMARY KEY,              -- 评论ID (UUID)
      diaryId TEXT NOT NULL,            -- 日记ID
      content TEXT NOT NULL,            -- 评论内容
      parentId TEXT,                    -- 父评论ID (用于回复)
      userId TEXT,                      -- 评论用户ID
      nickname TEXT,                    -- 访客昵称
      qq TEXT,                          -- 访客QQ号
      createdAt TEXT NOT NULL           -- 评论时间
    )
  `);

    // ==================== 日记点赞表 (旧，已废弃) ====================
    // 已迁移到统一的 likes 表，保留用于兼容
    db.exec(`
    CREATE TABLE IF NOT EXISTS diary_likes (
      id TEXT PRIMARY KEY,              -- 点赞记录ID
      diaryId TEXT NOT NULL,            -- 日记ID
      userId TEXT,                      -- 点赞用户ID
      ip TEXT,                          -- 点赞者IP
      createdAt TEXT NOT NULL           -- 点赞时间
    )
  `);

    // 迁移：为 diary_likes 添加 userId 字段
    try {
        db.exec(`ALTER TABLE diary_likes ADD COLUMN userId TEXT`);
    } catch { /* 列已存在 */ }

    // ==================== 统一评论表 ====================
    // 支持多种内容类型的评论，包括日记、照片、留言等
    db.exec(`
    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,              -- 评论ID (UUID)
      targetType TEXT NOT NULL,         -- 目标类型 (diary/photo/message)
      targetId TEXT NOT NULL,           -- 目标ID (对应类型的记录ID)
      parentId TEXT,                    -- 父评论ID (用于嵌套回复)
      content TEXT NOT NULL,            -- 评论内容
      userId TEXT,                      -- 评论用户ID (登录用户才有)
      nickname TEXT,                    -- 访客昵称 (未登录时填写)
      qq TEXT,                          -- 访客QQ号 (用于获取头像)
      likes INTEGER DEFAULT 0,          -- 点赞数 (冗余字段)
      createdAt TEXT NOT NULL           -- 评论时间 (ISO 8601)
    )
  `);

    // 迁移：为 comments 表添加 replyToId 和 replyToNickname 字段
    try {
        db.exec(`ALTER TABLE comments ADD COLUMN replyToId TEXT`);
    } catch {
        /* 列已存在 */
    }
    try {
        db.exec(`ALTER TABLE comments ADD COLUMN replyToNickname TEXT`);
    } catch {
        /* 列已存在 */
    }

    // ==================== 评论点赞表 (旧，已废弃) ====================
    // 已迁移到统一的 likes 表，保留用于兼容
    db.exec(`
    CREATE TABLE IF NOT EXISTS comment_likes (
      id TEXT PRIMARY KEY,              -- 点赞记录ID
      commentId TEXT NOT NULL,          -- 评论ID
      userId TEXT,                      -- 点赞用户ID
      ip TEXT,                          -- 点赞者IP
      createdAt TEXT NOT NULL           -- 点赞时间
    )
  `);

    // 迁移：为 comment_likes 添加 userId 字段
    try {
        db.exec(`ALTER TABLE comment_likes ADD COLUMN userId TEXT`);
    } catch { /* 列已存在 */ }

    // ==================== 回复点赞表 (旧，已废弃) ====================
    // 用于留言回复的点赞，已迁移到统一的 likes 表
    db.exec(`
    CREATE TABLE IF NOT EXISTS reply_likes (
      id TEXT PRIMARY KEY,              -- 点赞记录ID
      replyId TEXT NOT NULL,            -- 回复ID
      userId TEXT,                      -- 点赞用户ID
      ip TEXT,                          -- 点赞者IP
      createdAt TEXT NOT NULL           -- 点赞时间
    )
  `);

    // 迁移：为 reply_likes 添加 userId 字段
    try {
        db.exec(`ALTER TABLE reply_likes ADD COLUMN userId TEXT`);
    } catch { /* 列已存在 */ }

    // ==================== 公告分类表 ====================
    // 存储公告的分类，如公告、更新日志等
    db.exec(`
    CREATE TABLE IF NOT EXISTS announcement_categories (
      id TEXT PRIMARY KEY,              -- 分类ID (内置用固定ID如announcement/changelog)
      name TEXT NOT NULL,               -- 分类名称 (如：公告、更新日志)
      icon TEXT DEFAULT '📢',           -- 分类图标 (emoji)
      color TEXT DEFAULT 'pink',        -- 分类颜色
      sortOrder INTEGER DEFAULT 0,      -- 排序顺序
      isBuiltin INTEGER DEFAULT 0,      -- 是否内置 (1=内置不可删除, 0=自定义)
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);

    // 初始化内置公告分类（只在表为空时插入）
    const announcementCategoryCount = db
        .prepare("SELECT COUNT(*) as count FROM announcement_categories")
        .get() as { count: number };
    if (announcementCategoryCount.count === 0) {
        const builtinAnnouncementCategories = [
            { id: "announcement", name: "公告", icon: "📢", color: "pink" },
            { id: "changelog", name: "更新日志", icon: "📝", color: "blue" }
        ];
        const timestamp = now();
        const stmt = db.prepare(`
      INSERT INTO announcement_categories (id, name, icon, color, sortOrder, isBuiltin, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?)
    `);
        builtinAnnouncementCategories.forEach((cat, index) => {
            stmt.run(
                cat.id,
                cat.name,
                cat.icon,
                cat.color,
                index,
                timestamp,
                timestamp
            );
        });
    }

    // ==================== 公告表 ====================
    // 存储系统公告和更新日志
    db.exec(`
    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,              -- 公告唯一ID (UUID)
      title TEXT NOT NULL,              -- 公告标题
      content TEXT NOT NULL,            -- 公告内容 (Markdown格式)
      summary TEXT,                     -- 摘要 (用于列表展示)
      categoryId TEXT,                  -- 分类ID (关联 announcement_categories)
      isPublished INTEGER DEFAULT 1,    -- 是否已发布 (1=已发布, 0=草稿)
      isPinned INTEGER DEFAULT 0,       -- 是否置顶 (1=置顶, 0=普通)
      viewCount INTEGER DEFAULT 0,      -- 浏览次数
      userId TEXT NOT NULL,             -- 发布者用户ID
      createdAt TEXT NOT NULL,          -- 创建时间 (ISO 8601)
      updatedAt TEXT NOT NULL           -- 更新时间 (ISO 8601)
    )
  `);
}

/**
 * 迁移旧点赞表数据到统一的 likes 表
 * 此函数幂等，可重复执行
 */
function migrateLikesToUnifiedTable(db: Database.Database) {
    // 检查是否已经迁移过（通过检查 likes 表是否有数据）
    const likesCount = db.prepare("SELECT COUNT(*) as count FROM likes").get() as { count: number };
    
    // 检查各旧表是否存在及数据量
    const tables = [
        { name: "message_likes", targetType: "message", idField: "messageId" },
        { name: "diary_likes", targetType: "diary", idField: "diaryId" },
        { name: "comment_likes", targetType: "comment", idField: "commentId" },
        { name: "reply_likes", targetType: "reply", idField: "replyId" }
    ];

    let totalOldLikes = 0;
    for (const table of tables) {
        try {
            const count = db.prepare(`SELECT COUNT(*) as count FROM ${table.name}`).get() as { count: number };
            totalOldLikes += count.count;
        } catch {
            // 表不存在，跳过
        }
    }

    // 如果新表已有数据或旧表没数据，跳过迁移
    if (likesCount.count > 0 || totalOldLikes === 0) {
        return;
    }

    console.log(`🔄 开始迁移点赞数据，共 ${totalOldLikes} 条...`);

    // 开始迁移
    const insertStmt = db.prepare(`
        INSERT INTO likes (id, targetType, targetId, userId, ip, createdAt)
        VALUES (?, ?, ?, ?, ?, ?)
    `);

    let migratedCount = 0;

    for (const table of tables) {
        try {
            const rows = db.prepare(`SELECT * FROM ${table.name}`).all() as any[];
            for (const row of rows) {
                try {
                    insertStmt.run(
                        row.id,
                        table.targetType,
                        row[table.idField],
                        row.userId || null,
                        row.ip || null,
                        row.createdAt
                    );
                    migratedCount++;
                } catch (e) {
                    // 可能是重复 ID，跳过
                }
            }
        } catch {
            // 表不存在，跳过
        }
    }

    console.log(`✅ 点赞数据迁移完成，共迁移 ${migratedCount} 条`);
}

/**
 * 初始化默认数据
 */
function initDefaultData(db: Database.Database) {
    const config = useRuntimeConfig();
    const timestamp = now();

    // 通知集成已移除；启动时清理旧部署留在设置表中的通知配置及凭据。
    const legacyNotificationKeys = db.prepare(
        "DELETE FROM settings WHERE substr(key, 1, 7) = 'notify_'"
    ).run();
    if (legacyNotificationKeys.changes > 0) {
        console.log(`已清理 ${legacyNotificationKeys.changes} 项旧通知配置`);
    }

    // Initial passwords only; later password changes in the UI are preserved.
    for (const account of [
        { id: "golden", label: "小金毛", password: config.goldenPassword },
        { id: "white", label: "小白", password: config.whitePassword }
    ]) {
        const exists = db.prepare("SELECT 1 FROM users WHERE accountId = ?").get(account.id);
        if (exists) continue;
        if (typeof account.password !== "string" || !/^[\x21-\x7e]{10,128}$/.test(account.password)) {
            throw new Error(`${account.label}账号首次初始化失败：请在 .env 设置不含空格的 10–128 字符密码`);
        }
        db.prepare(`
            INSERT INTO users (id, accountId, username, nickname, avatar, password, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            generateId(),
            account.id,
            config[`${account.id}Username`],
            config[`${account.id}Nickname`],
            config[`${account.id}Avatar`],
            bcrypt.hashSync(account.password, 10),
            timestamp,
            timestamp
        );
        console.log(`✅ ${account.label}账号已创建`);
    }
}

// ==================== 工具函数 ====================

/**
 * 生成唯一 ID
 */
export function generateId(): string {
    return uuid();
}

/**
 * 获取当前时间 ISO 字符串
 */
export function now(): string {
    return new Date().toISOString();
}

/**
 * 解析 JSON 字段（处理数据库中存储的 JSON 字符串）
 */
export function parseJson<T>(value: string | null, defaultValue: T): T {
    if (!value) return defaultValue;
    try {
        return JSON.parse(value);
    } catch {
        return defaultValue;
    }
}

/**
 * 序列化为 JSON 字符串（用于存入数据库）
 */
export function toJson(value: any): string {
    return JSON.stringify(value);
}

// ==================== 通用数据库操作 ====================

/**
 * 查询所有记录
 */
export function findAll<T>(table: string, where?: string, params?: any[]): T[] {
    const db = getDb();
    const sql = where
        ? `SELECT * FROM ${table} WHERE ${where}`
        : `SELECT * FROM ${table}`;
    return db.prepare(sql).all(...(params || [])) as T[];
}

/**
 * 查询单条记录
 */
export function findOne<T>(
    table: string,
    where: string,
    params: any[]
): T | undefined {
    const db = getDb();
    return db
        .prepare(`SELECT * FROM ${table} WHERE ${where}`)
        .get(...params) as T | undefined;
}

/**
 * 根据 ID 查询
 */
export function findById<T>(table: string, id: string): T | undefined {
    return findOne<T>(table, "id = ?", [id]);
}

/**
 * 插入记录
 */
export function insert(table: string, data: Record<string, any>): void {
    const db = getDb();
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map(() => "?").join(", ");

    db.prepare(
        `INSERT INTO ${table} (${keys.join(", ")}) VALUES (${placeholders})`
    ).run(...values);
}

/**
 * 更新记录
 */
export function update(
    table: string,
    id: string,
    data: Record<string, any>
): void {
    const db = getDb();
    const sets = Object.keys(data)
        .map((k) => `${k} = ?`)
        .join(", ");
    const values = [...Object.values(data), id];

    db.prepare(`UPDATE ${table} SET ${sets} WHERE id = ?`).run(...values);
}

/**
 * 删除记录
 */
export function remove(table: string, id: string): void {
    const db = getDb();
    db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
}

/**
 * 统计记录数
 */
export function count(table: string, where?: string, params?: any[]): number {
    const db = getDb();
    const sql = where
        ? `SELECT COUNT(*) as count FROM ${table} WHERE ${where}`
        : `SELECT COUNT(*) as count FROM ${table}`;
    const result = db.prepare(sql).get(...(params || [])) as { count: number };
    return result.count;
}
