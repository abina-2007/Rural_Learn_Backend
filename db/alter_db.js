const db = require('../config/db');

async function alterTable() {
  try {
    console.log('🔄 Altering users table language column...');
    
    // Modify column type to VARCHAR(50)
    await db.query('ALTER TABLE users MODIFY COLUMN language VARCHAR(50) DEFAULT "en"');
    
    console.log('✅ Altered users table successfully. Now modifying any pre-seeded data language codes...');
    
    // Update Rajesh (student) to 'hi' if they had regional, Pooja to 'hi' if regional
    await db.query('UPDATE users SET language = "hi" WHERE language = "regional"');
    
    console.log('✅ Updated regional codes to "hi" in users table.');
    
  } catch (error) {
    console.error('❌ Failed to alter table:', error);
  } finally {
    process.exit();
  }
}

alterTable();
