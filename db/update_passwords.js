const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function update() {
  try {
    const passwordText = 'password123';
    
    // Generate valid hash
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(passwordText, salt);
    
    console.log(`Generated fresh hash for "${passwordText}": ${hash}`);
    
    // Update all seeded users
    const [result] = await db.query('UPDATE users SET password = ?', [hash]);
    console.log(`✅ Updated ${result.affectedRows} users in database.`);
    
    // Verify
    const match = await bcrypt.compare(passwordText, hash);
    console.log(`Verification check: ${match ? 'SUCCESS' : 'FAILED'}`);
    
  } catch (error) {
    console.error('Failed to update passwords:', error);
  } finally {
    process.exit();
  }
}

update();
