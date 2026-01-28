const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || "localhost",
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "url_shortener",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

(async () => {
  try {
    const connection = await pool.getConnection();
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS urls (
        id INT AUTO_INCREMENT PRIMARY KEY,
        shortLink VARCHAR(255) UNIQUE NOT NULL,
        originalUrl LONGTEXT NOT NULL,
        totalClicks INT DEFAULT 0,
        expiryDate DATETIME NOT NULL,
        creationDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX(shortLink),
        INDEX(expiryDate)
      )
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS click_data (
        id INT AUTO_INCREMENT PRIMARY KEY,
        url_id INT NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        referrer VARCHAR(255),
        location VARCHAR(50),
        FOREIGN KEY(url_id) REFERENCES urls(id) ON DELETE CASCADE,
        INDEX(url_id),
        INDEX(timestamp)
      )
    `);

    connection.release();
    console.log("Connected to MySQL and tables initialized");
  } catch (err) {
    console.error("Error initializing MySQL database:", err);
  }
})();

module.exports = pool;
