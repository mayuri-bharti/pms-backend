// import mysql from "mysql2";
// import dotenv from "dotenv";

// dotenv.config();

// const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASS,
//   database: process.env.DB_NAME,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// });

// // 🔍 Test MySQL Connection
// pool.getConnection((err, connection) => {
//   if (err) {
//     console.error("❌ MySQL Connection Failed:", err.message);
//   } else {
//     console.log("✅ MySQL Connected Successfully");
//     connection.release();
//   }
// });

// export default pool.promise();




import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: process.env.NODE_ENV === "production"
    ? { rejectUnauthorized: true }
    : false
});

// Test connection (local dev only)
if (process.env.NODE_ENV !== "production") {
  pool.getConnection((err, connection) => {
    if (err) {
      console.error("❌ MySQL Connection Failed:", err.message);
    } else {
      console.log("✅ MySQL Connected Successfully");
      connection.release();
    }
  });
}

export default pool.promise();
