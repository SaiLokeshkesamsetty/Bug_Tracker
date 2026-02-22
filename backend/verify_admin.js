const mysql = require('mysql2/promise');
require('dotenv').config();

async function verifyAdmin() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('Connected to database.');

        // Check table structure
        console.log('--- Table Structure: users ---');
        const [columns] = await connection.execute('DESCRIBE users');
        columns.forEach(col => console.log(`${col.Field} (${col.Type})`));
        console.log('------------------------------');

        // 1. Fetch Admin Role
        const [roles] = await connection.execute('SELECT * FROM roles WHERE name = ?', ['Admin']);
        if (roles.length > 0) {
            console.log(`✅ 'Admin' role found. ID: ${roles[0].id}`);
        }

        // 2. Fetch Admin User
        const [users] = await connection.execute('SELECT * FROM users WHERE username = ?', ['admin']);

        if (users.length > 0) {
            const user = users[0];
            console.log(`✅ User 'admin' found. Keys:`, Object.keys(user));
        }

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('Error verifying admin user:', error);
        process.exit(1);
    }
}

verifyAdmin();
