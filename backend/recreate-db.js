const mysql = require('mysql2/promise');
require('dotenv').config();

async function recreateDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD
        });

        // Drop old database
        await connection.query(`DROP DATABASE IF EXISTS \`bugtracker_db\`;`);
        console.log(`Database 'bugtracker_db' dropped.`);

        // Create new database (using env var which should be updated to 'bugtracker')
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`);
        console.log(`Database '${process.env.DB_NAME}' created.`);

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('Error recreating database:', error);
        process.exit(1);
    }
}

recreateDatabase();
