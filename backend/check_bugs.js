
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const { Bug, Project, User } = require('./models');
const { sequelize } = require('./config/db');

async function checkBugs() {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB.');

        const bugs = await Bug.findAll({
            include: [
                { model: Project, attributes: ['name'] },
                { model: User, as: 'reporter', attributes: ['username'] }
            ],
            order: [['createdAt', 'DESC']],
            limit: 5
        });

        console.log('\n--- Latest 5 Bugs in Database ---');
        if (bugs.length === 0) {
            console.log('No bugs found.');
        } else {
            bugs.forEach(bug => {
                console.log(`ID: ${bug.id}`);
                console.log(`Title: ${bug.title}`);
                console.log(`Type: ${bug.type}`);
                console.log(`Project: ${bug.Project ? bug.Project.name : 'N/A'}`);
                console.log(`Reporter: ${bug.reporter ? bug.reporter.username : 'N/A'}`);
                console.log(`Status: ${bug.status}`);
                console.log(`Priority: ${bug.priority}`);
                console.log(`Severity: ${bug.severity}`);
                console.log('-----------------------------------');
            });
        }

    } catch (error) {
        console.error('Error fetching bugs:', error);
    } finally {
        await sequelize.close();
    }
}

checkBugs();
