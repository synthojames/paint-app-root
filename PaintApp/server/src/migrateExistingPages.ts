import db from './database';
import { snapshotService } from './snapshotService';

/**
 * Migration script to create snapshots for existing pages with > 5000 operations
 * Run this once after deploying the snapshot system
 */
async function migrateExistingPages() {
    console.log('Starting migration of existing pages...');

    try {
        // Find all pages with more than 5000 operations
        const pagesQuery = `
            SELECT pageID, COUNT(*) as opCount
            FROM drawOperation
            GROUP BY pageID
            HAVING opCount > 5000
        `;

        const pages = db.prepare(pagesQuery).all() as Array<{ pageID: string; opCount: number }>;

        if (pages.length === 0) {
            console.log('No pages found with more than 5000 operations. Migration complete.');
            return;
        }

        console.log(`Found ${pages.length} page(s) that need migration:`);

        for (const page of pages) {
            console.log(`  - Page ${page.pageID}: ${page.opCount} operations`);
        }

        // Create snapshots for each page
        let successCount = 0;
        let failCount = 0;

        for (const page of pages) {
            try {
                console.log(`\nProcessing page ${page.pageID}...`);
                const result = await snapshotService.createSnapshot(page.pageID);
                console.log(`  ✓ Created snapshot ${result.snapshotID}`);
                console.log(`  ✓ Consolidated ${result.operationsConsolidated} operations`);

                // Verify the result
                const remainingOps = db.prepare('SELECT COUNT(*) as count FROM drawOperation WHERE pageID = ?')
                    .get(page.pageID) as any;
                console.log(`  ✓ Remaining operations: ${remainingOps.count}`);

                successCount++;
            } catch (error) {
                console.error(`  ✗ Failed to create snapshot for page ${page.pageID}:`, error);
                failCount++;
            }
        }

        console.log(`\n=== Migration Summary ===`);
        console.log(`Total pages processed: ${pages.length}`);
        console.log(`Successful: ${successCount}`);
        console.log(`Failed: ${failCount}`);
        console.log(`========================\n`);

    } catch (error) {
        console.error('Migration failed:', error);
        throw error;
    }
}

// Run migration if called directly
if (require.main === module) {
    migrateExistingPages()
        .then(() => {
            console.log('Migration completed successfully');
            process.exit(0);
        })
        .catch((error) => {
            console.error('Migration failed:', error);
            process.exit(1);
        });
}

export { migrateExistingPages };
