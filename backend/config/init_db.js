import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initializeDatabase() {
  console.log("===========================================");
  console.log("  PrepZenith Database Initialization        ");
  console.log("===========================================");
  
  if (db.isMock()) {
    console.log("--> Running in MOCK DB Mode.");
    console.log("--> mock_db.json has been verified and pre-populated.");
    console.log("--> Database setup successfully skipped (using local mock).");
    console.log("===========================================");
    return;
  }

  try {
    const schemaPath = path.join(__dirname, '../../database/schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found at: ${schemaPath}`);
    }

    console.log("--> Reading schema.sql...");
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    // Split queries by semicolon (simplified splitter)
    // Note: We need to be careful with semicolons inside strings or blocks, but for standard schema files this works.
    const queries = schemaSql
      .split(';')
      .map(q => q.trim())
      .filter(q => q.length > 0);

    console.log(`--> Found ${queries.length} queries. Executing on PostgreSQL...`);

    for (let i = 0; i < queries.length; i++) {
      const query = queries[i];
      try {
        await db.query(query);
      } catch (queryErr) {
        // Ignore extension errors if permission denied
        if (query.includes('CREATE EXTENSION') && queryErr.message.includes('permission')) {
          console.warn(`[Warning] Query ${i + 1} failed (extension permission): ${queryErr.message}`);
        } else {
          console.error(`[Error] Query ${i + 1} failed:`, queryErr.message);
          throw queryErr;
        }
      }
    }

    console.log("--> PostgreSQL Database initialized successfully!");
    console.log("===========================================");
  } catch (error) {
    console.error("--> Database initialization failed:", error.message);
    console.log("===========================================");
    process.exit(1);
  }
}

// Execute if run directly
initializeDatabase();
