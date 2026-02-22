
const { sequelize } = require('./config/db');
const { DataTypes } = require('sequelize');

async function addFileUrlColumn() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const queryInterface = sequelize.getQueryInterface();
        const tableInfo = await queryInterface.describeTable('Projects');

        if (!tableInfo.file_url) {
            console.log('Adding "file_url" column to Projects table...');
            await queryInterface.addColumn('Projects', 'file_url', {
                type: DataTypes.STRING,
                allowNull: true
            });
            console.log('Column "file_url" added successfully.');
        } else {
            console.log('Column "file_url" already exists.');
        }

    } catch (error) {
        console.error('Unable to connect to the database or run migration:', error);
    } finally {
        await sequelize.close();
    }
}

addFileUrlColumn();
