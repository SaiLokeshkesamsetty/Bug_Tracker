const { User, Role } = require('./models');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function testLogin() {
    console.log('--- Testing Login Logic ---');
    const identifier = 'admin';
    const password = '2005';
    console.log(`Identifier: ${identifier}`);
    console.log(`Password: ${password}`);

    try {
        const user = await User.findOne({
            where: {
                [Op.or]: [
                    { email: identifier },
                    { username: identifier }
                ]
            },
            include: [{ model: Role }]
        });

        if (!user) {
            console.error('❌ User not found.');
            return;
        }

        console.log(`✅ User found: ${user.username}`);
        console.log(`User Role Object:`, user.Role ? JSON.stringify(user.Role.toJSON()) : 'undefined');

        const isMatch = await bcrypt.compare(password, user.password_hash);
        console.log(`Password Match: ${isMatch}`);

        if (isMatch) {
            if (user.Role) {
                console.log(`Role Name: ${user.Role.name}`);
                if (user.Role.name === 'Admin') {
                    console.log('✅ Login successful! Role matches.');
                } else {
                    console.error(`❌ Role mismatch. Expected Admin, got ${user.Role.name}`);
                }
            } else {
                console.error('❌ User has no Role associated (user.Role is null/undefined).');
            }
        } else {
            console.error('❌ Password verification failed.');
        }

    } catch (error) {
        console.error('Error during test:', error);
    } finally {
        // We need to close the connection, but models/index sets up the connection.
        // We can access sequelize from models/index
        const { sequelize } = require('./models');
        await sequelize.close();
    }
}

testLogin();
