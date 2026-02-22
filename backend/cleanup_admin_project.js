
const { Project } = require('./models');
const { sequelize } = require('./config/db');
const { Op } = require('sequelize');

async function cleanup() {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB.');

        // Delete projects that start with "Admin Project"
        const deletedCount = await Project.destroy({
            where: {
                name: {
                    [Op.like]: 'Admin Project%'
                }
            }
        });

        console.log(`Deleted ${deletedCount} projects matching 'Admin Project%'.`);

    } catch (error) {
        console.error('Cleanup failed:', error);
    } finally {
        await sequelize.close();
    }
}

cleanup();
