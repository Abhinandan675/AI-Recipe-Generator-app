import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pkg from 'pg';

const { Pool } = pkg;

// Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

// Create DB pool
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

async function runMigration() {
    let client;

    try {
        console.log('🚀 Starting database migration...');

        // Connect to DB
        client = await pool.connect();

        // Resolve schema path safely
        const schemaPath = path.join(__dirname, 'config', 'schema.sql');

        if (!fs.existsSync(schemaPath)) {
            throw new Error(`schema.sql not found at: ${schemaPath}`);
        }

        // Read SQL file
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        // Execute SQL
        await client.query(schemaSql);

        console.log('✅ Migration completed successfully!');
        console.log('📦 Tables created:');
        console.log(' - users');
        console.log(' - user_preferences');
        console.log(' - pantry_items');
        console.log(' - recipes');
        console.log(' - recipe_ingredients');
        console.log(' - recipe_nutrition');
        console.log(' - meal_plans');
        console.log(' - shopping_list_items');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
    } finally {
        if (client) {
            client.release();
        }
        await pool.end();
    }
}

// IMPORTANT: Call the function
runMigration().catch(err => {
    console.error('Unexpected error:', err);
});