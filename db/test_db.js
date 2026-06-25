const mysql = require('mysql2/promise');

const passwords = [
  '', 
  'password', 
  'root', 
  'admin', 
  'mysql', 
  '12345678', 
  '1234', 
  '12345', 
  '123456', 
  'password_here', 
  'password123', 
  'root123', 
  'admin123', 
  'rootroot', 
  'mysqlroot', 
  'root@123',
  'MySQL',
  'MySQL80'
];

async function test() {
  for (const pw of passwords) {
    try {
      console.log(`Testing password: "${pw}"`);
      const conn = await mysql.createConnection({
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: pw
      });
      console.log(`\n🎉 SUCCESS! The password is "${pw}"`);
      await conn.end();
      return;
    } catch (e) {
      console.log(`❌ Failed: ${e.message}`);
    }
  }
  console.log('\n🙁 None of the tested passwords worked.');
}

test();
