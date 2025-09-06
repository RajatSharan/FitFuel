const mysql = require('mysql2/promise');

// Create a connection pool to the MySQL database.
// You MUST replace the placeholder values with your actual database credentials.
const pool = mysql.createPool({
    host: 'localhost',   
    user: 'root', 
    password: 'Happysoul@25', 
    database: 'fitfuel_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;
