
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const { Bug, User, Project } = require('./models');
const { sequelize } = require('./config/db');

async function debugUserBugs() {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB.');

        const user = await User.findOne({ where: { username: 'tester' } });
        if (!user) {
            console.log('User "tester" not found.');
            return;
        }
        console.log(`User ID for "tester": ${user.id}`);

        const reported = await Bug.findAll({ where: { reporterId: user.id } });
        const tested = await Bug.findAll({ where: { testerId: user.id } });
        const assigned = await Bug.findAll({ where: { assigneeId: user.id } });

        console.log(`Bugs Reported by tester: ${reported.length}`);
        console.log(`Bugs Assigned as Tester: ${tested.length}`);
        console.log(`Bugs Assigned as Developer: ${assigned.length}`);

        if (tested.length > 0) {
            console.log('\n--- Bugs Assigned as Tester ---');
            tested.forEach(b => console.log(`ID: ${b.id}, Title: ${b.title}, Status: ${b.status}`));
        }

    } catch (error) {
        console.error('Error debugging:', error);
    } finally {
        await sequelize.close();
    }
}

debugUserBugs();
