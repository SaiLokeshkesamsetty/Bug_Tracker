const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function createAdmin() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('Connected to database.');

        // 1. Remove all existing users
        console.log('Removing all existing users...');
        await connection.execute('DELETE FROM users');
        console.log('All users removed.');

        // 2. Ensure Admin Role exists
        const [roles] = await connection.execute('SELECT id FROM roles WHERE name = ?', ['Admin']);
        let adminRoleId;

        if (roles.length === 0) {
            console.log("Admin role not found. Creating it...");
            const [result] = await connection.execute('INSERT INTO roles (name, description, createdAt, updatedAt) VALUES (?, ?, NOW(), NOW())', ['Admin', 'Administrator with full access']);
            adminRoleId = result.insertId;
        } else {
            adminRoleId = roles[0].id;
        }

        // 3. Create Admin User
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('2005', salt);

        console.log('Creating admin user...');
        await connection.execute(
            'INSERT INTO users (username, email, password_hash, RoleId, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())',
            ['admin', 'admin@example.com', hashedPassword, adminRoleId]
        );
        console.log('Admin user created successfully: username=admin, password=2005');

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('Error creating admin user:', error);
        process.exit(1);
    }
}

createAdmin();
