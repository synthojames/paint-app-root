import Database from 'better-sqlite3';
declare const db: Database.Database;
declare function initializeDatabase(): void;
export default db;
export { initializeDatabase };
