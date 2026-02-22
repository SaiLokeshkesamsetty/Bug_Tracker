
const { User, Role } = require('./models');
const { sequelize } = require('./config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const BASE_URL = 'http://localhost:5000/api';

async function test() {
    try {
        console.log('--- DIAGNOSTIC START ---');

        // 1. Create a temporary User if not exists
        await sequelize.sync({ force: false });

        let userRole = await Role.findOne({ where: { name: 'User' } });
        if (!userRole) {
            console.log('Error: Role "User" not found in DB!');
            // Try case insensitive find
            const roles = await Role.findAll();
            const found = roles.find(r => r.name.toLowerCase() === 'user');
            if (found) {
                console.log(`Found "User" role as "${found.name}" (ID: ${found.id})`);
                userRole = found;
            } else {
                console.log('Available Roles:', roles.map(r => r.name));
                return;
            }
        }

        const email = 'testuser_' + Date.now() + '@example.com';
        const password = 'password123';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            username: 'testuser_' + Date.now(),
            email: email,
            password_hash: hashedPassword,
            roleId: userRole.id
        });

        console.log(`Created test user: ${user.username} with Role: ${userRole.name}`);

        // 2. Generate Token
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        // 3. Try to Create Project
        console.log('Attempting to create project with User token...');

        const response = await fetch(`${BASE_URL}/projects`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                name: 'Test Project ' + Date.now(),
                description: 'Created by diagnostic script',
                managerId: user.id
            })
        });

        if (response.status === 201) {
            console.log('SUCCESS: Project created successfully by User.');
        } else {
            console.log(`FAILURE: Status ${response.status}`);
            const text = await response.text();
            console.log('Response:', text);
        }

        // 4. Test as Admin (Should FAIL)
        let adminRole = await Role.findOne({ where: { name: 'Admin' } });
        if (!adminRole) {
            console.log("Admin role not found, skipping admin test");
        } else {
            // Create temp admin
            const adminEmail = 'testadmin_' + Date.now() + '@example.com';
            const adminUser = await User.create({
                username: 'testadmin_' + Date.now(),
                email: adminEmail,
                password_hash: hashedPassword,
                roleId: adminRole.id
            });
            const adminToken = jwt.sign({ id: adminUser.id }, process.env.JWT_SECRET, { expiresIn: '1d' });

            console.log('Attempting to create project with Admin token (Should FAIL)...');
            const adminResponse = await fetch(`${BASE_URL}/projects`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                },
                body: JSON.stringify({
                    name: 'Admin Project ' + Date.now(),
                    description: 'Should fail',
                    managerId: adminUser.id
                })
            });

            if (adminResponse.status === 403) {
                console.log('SUCCESS: Admin was correctly blocked (403 Forbidden).');
            } else if (adminResponse.status === 201) {
                console.log('FAILURE: Admin was able to create project! (Security Issue)');
            } else {
                console.log(`Unexpected Status for Admin: ${adminResponse.status}`);
                console.log('Response:', await adminResponse.text());
            }
        }

    } catch (error) {
        console.error('Diagnostic Script Error:', error);
    } finally {
        process.exit();
    }
}

test();
