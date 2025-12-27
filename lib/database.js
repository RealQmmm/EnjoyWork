const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// 确保数据目录存在
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'enjoywork.db');
const db = new Database(dbPath);

// 创建消息表
db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        username TEXT NOT NULL,
        content TEXT NOT NULL,
        type TEXT DEFAULT 'text',
        fileUrl TEXT,
        fileName TEXT,
        fileSize INTEGER,
        timestamp INTEGER NOT NULL,
        avatar TEXT
    )
`);

// 创建索引以提高查询性能
db.exec(`
    CREATE INDEX IF NOT EXISTS idx_timestamp ON messages(timestamp DESC)
`);

// 消息操作
const messageOps = {
    // 保存消息
    save: (message) => {
        const stmt = db.prepare(`
            INSERT INTO messages (id, userId, username, content, type, fileUrl, fileName, fileSize, timestamp, avatar)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        stmt.run(
            message.id,
            message.userId,
            message.username,
            message.content,
            message.type || 'text',
            message.fileUrl || null,
            message.fileName || null,
            message.fileSize || null,
            message.timestamp,
            message.avatar || null
        );
    },

    // 获取最近的消息
    getRecent: (limit = 100) => {
        const stmt = db.prepare(`
            SELECT * FROM messages 
            ORDER BY timestamp DESC 
            LIMIT ?
        `);

        return stmt.all(limit).reverse();
    },

    // 获取指定时间之后的消息
    getAfter: (timestamp) => {
        const stmt = db.prepare(`
            SELECT * FROM messages 
            WHERE timestamp > ?
            ORDER BY timestamp ASC
        `);

        return stmt.all(timestamp);
    },

    // 删除旧消息（保留最近N条）
    cleanup: (keepCount = 1000) => {
        const stmt = db.prepare(`
            DELETE FROM messages 
            WHERE id NOT IN (
                SELECT id FROM messages 
                ORDER BY timestamp DESC 
                LIMIT ?
            )
        `);

        const result = stmt.run(keepCount);
        return result.changes;
    }
};

module.exports = {
    db,
    messageOps
};
