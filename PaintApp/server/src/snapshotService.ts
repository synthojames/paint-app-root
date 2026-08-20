import { createCanvas } from 'canvas';
import { randomUUID } from 'crypto';
import db from './database';
import { DrawOperation } from '@paintapp/gen-shared';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const SNAPSHOT_THRESHOLD = 5000; // Create snapshot at 5000 operations
const OPERATIONS_TO_KEEP = 5000; // Keep most recent 5000 operations after snapshot

interface SnapshotResult {
    snapshotID: string;
    operationsConsolidated: number;
}

export class SnapshotService {
    /**
     * Creates a snapshot of the current page state by rendering all operations to a canvas
     * and saving the resulting image to the database
     */
    async createSnapshot(pageID: string): Promise<SnapshotResult> {
        // Fetch all current operations for the page
        const stmt = db.prepare('SELECT * FROM drawOperation WHERE pageID = ? ORDER BY timestamp ASC');
        const operations = stmt.all(pageID) as DrawOperation[];

        if (operations.length === 0) {
            throw new Error('No operations to snapshot');
        }

        // Create canvas and render all operations
        const canvas = createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
        const ctx = canvas.getContext('2d');

        // Set white background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Render all operations
        let lastStrokeID = '';
        let lastPos: { x: number; y: number } | null = null;

        for (const op of operations) {
            // Reset position when starting a new stroke
            if (op.strokeID !== lastStrokeID) {
                lastPos = null;
                lastStrokeID = op.strokeID as string;
            }

            const color = op.tool === 'eraser' ? '#ffffff' : (op.color as string);
            const strokeSize = op.strokeSize as number;
            const x = op.xAxis as number;
            const y = op.yAxis as number;

            ctx.strokeStyle = color;
            ctx.lineWidth = strokeSize;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            if (lastPos) {
                ctx.beginPath();
                ctx.moveTo(lastPos.x, lastPos.y);
                ctx.lineTo(x, y);
                ctx.stroke();
            }

            lastPos = { x, y };
        }

        // Convert canvas to PNG buffer
        const imageBuffer = canvas.toBuffer('image/png');

        // Save snapshot to database
        const snapshotID = randomUUID();
        const now = Date.now();
        const insertStmt = db.prepare(
            'INSERT INTO pageSnapshot (snapshotID, pageID, imageData, createdAt, operationCount) VALUES (?, ?, ?, ?, ?)'
        );
        insertStmt.run(snapshotID, pageID, imageBuffer, now, operations.length);

        // Delete old operations, keeping only the most recent OPERATIONS_TO_KEEP
        const operationsToDelete = Math.max(0, operations.length - OPERATIONS_TO_KEEP);
        if (operationsToDelete > 0) {
            const deleteStmt = db.prepare(`
                DELETE FROM drawOperation
                WHERE pageID = ?
                AND operationID IN (
                    SELECT operationID
                    FROM drawOperation
                    WHERE pageID = ?
                    ORDER BY timestamp ASC
                    LIMIT ?
                )
            `);
            deleteStmt.run(pageID, pageID, operationsToDelete);
        }

        return {
            snapshotID,
            operationsConsolidated: operationsToDelete
        };
    }

    /**
     * Checks if a page needs a snapshot and creates one if threshold is reached
     */
    async checkAndCreateSnapshot(pageID: string): Promise<boolean> {
        const countRow = db.prepare('SELECT COUNT(*) as count FROM drawOperation WHERE pageID = ?').get(pageID) as any;

        if (countRow.count >= SNAPSHOT_THRESHOLD) {
            await this.createSnapshot(pageID);
            return true;
        }

        return false;
    }

    /**
     * Gets the most recent snapshot for a page
     */
    getLatestSnapshot(pageID: string): { snapshotID: string; imageData: Buffer; createdAt: number; operationCount: number } | null {
        const stmt = db.prepare(
            'SELECT snapshotID, imageData, createdAt, operationCount FROM pageSnapshot WHERE pageID = ? ORDER BY createdAt DESC LIMIT 1'
        );
        const row = stmt.get(pageID) as any;

        if (!row) {
            return null;
        }

        return {
            snapshotID: row.snapshotID,
            imageData: row.imageData as Buffer,
            createdAt: row.createdAt,
            operationCount: row.operationCount
        };
    }

    /**
     * Deletes all snapshots for a page (used when page is deleted)
     */
    deletePageSnapshots(pageID: string): void {
        const stmt = db.prepare('DELETE FROM pageSnapshot WHERE pageID = ?');
        stmt.run(pageID);
    }
}

export const snapshotService = new SnapshotService();
