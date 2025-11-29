require('dotenv').config();
const mysql = require('mysql2');

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'DDOKDOK'
});

db.connect(err => {
  if (err) throw err;
  console.log('DB 연결 성공!');
});

module.exports = db;
