const bcrypt = require('bcryptjs');
const db = require('../config/db');

async function check() {
  try {
    const [users] = await db.query('SELECT id, name, email, password, role FROM users');
    console.log('--- Seeded Users ---');
    users.forEach(u => {
      console.log(`ID: ${u.id} | Name: ${u.name} | Email: ${u.email} | Role: ${u.role}`);
    });

    const testPassword = 'password123';
    console.log('\n--- Bcrypt Verification ---');
    for (const u of users) {
      const match = await bcrypt.compare(testPassword, u.password);
      console.log(`User: ${u.email} | Password: "${testPassword}" | Match: ${match}`);
      
      // Let's generate a fresh hash for "password123" to compare
      if (!match) {
        const freshSalt = await bcrypt.genSalt(10);
        const freshHash = await bcrypt.hash(testPassword, freshSalt);
        console.log(`Fresh hash for "${testPassword}": ${freshHash}`);
      }
    }
  } catch (error) {
    console.error('Error during check:', error);
  } finally {
    process.exit();
  }
}

check();
