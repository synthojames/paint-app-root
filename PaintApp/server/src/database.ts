import Database from 'better-sqlite3';
const db: Database.Database = new Database('whiteboard.db');

function columnExists(table: string, column: string): boolean {
    const rows = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
    return rows.some(r => r.name === column);
}

function initializeDatabase(){
    db.exec(`
        CREATE TABLE IF NOT EXISTS board (
            boardID TEXT PRIMARY KEY,
            channelID TEXT NOT NULL,
            boardName TEXT NOT NULL,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME
        );
        CREATE TABLE IF NOT EXISTS page (
            pageID TEXT PRIMARY KEY,
            boardID TEXT NOT NULL,
            pageName TEXT NOT NULL,
            pageOrder INTEGER NOT NULL,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS drawOperation (
            operationID TEXT PRIMARY KEY,
            strokeID TEXT NOT NULL,
            userID TEXT NOT NULL,
            boardID TEXT NOT NULL,
            pageID TEXT NOT NULL,
            tool TEXT NOT NULL,
            color TEXT NOT NULL,
            strokeSize INTEGER NOT NULL,
            xAxis INTEGER NOT NULL,
            yAxis INTEGER NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS pageSnapshot (
            snapshotID TEXT PRIMARY KEY,
            pageID TEXT NOT NULL,
            imageData BLOB NOT NULL,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            operationCount INTEGER NOT NULL,
            FOREIGN KEY (pageID) REFERENCES page(pageID) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_snapshot_pageID ON pageSnapshot(pageID);
    `)
    if (!columnExists('board', 'createdBy')) db.exec(`ALTER TABLE board ADD COLUMN createdBy TEXT`);
    if (!columnExists('page', 'createdBy')) db.exec(`ALTER TABLE page ADD COLUMN createdBy TEXT`);
}
export default db;
export {initializeDatabase};