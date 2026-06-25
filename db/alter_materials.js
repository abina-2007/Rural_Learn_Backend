const db = require('../config/db');

async function migrate() {
  try {
    console.log('🔄 Migrating database tables for multi-regional support...');

    // 1. Alter materials table
    await db.query('ALTER TABLE materials MODIFY COLUMN language VARCHAR(50) DEFAULT "en"');
    await db.query('UPDATE materials SET language = "hi" WHERE language = "regional"');
    console.log('✅ Altered and migrated materials table.');

    // 2. Alter doubts table (if applicable) or check other tables
    // In schema.sql: doubts does not have a language column, but users does.
    // Let's check if there are other columns or if we need to do anything.

    console.log('🎉 Database migration complete.');
  } catch (e) {
    console.error('❌ Migration failed:', e);
  } finally {
    process.exit();
  }
}

migrate();
