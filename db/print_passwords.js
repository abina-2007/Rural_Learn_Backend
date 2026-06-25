const db = require('../config/db');

async function printPasswords() {
  try {
    const [users] = await db.query('SELECT id, name, email, password, LENGTH(password) as len FROM users');
    console.log('--- Stored Passwords ---');
    users.forEach(u => {
      console.log(`ID: ${u.id} | Email: ${u.email} | Hash: "${u.password}" | Length: ${u.len}`);
    });
  } catch (error) {
    console.error(error);
  } finally {
    process.exit();
  }
}

printPasswords();
