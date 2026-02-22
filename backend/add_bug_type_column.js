
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const { sequelize } = require('./config/db');
const { DataTypes } = require('sequelize');

async function addBugTypeColumn() {
    try {
        if (!process.env.DB_USER) {
            console.error('Error: DB_USER is not set. Environment variables might not be loaded.');
            console.error('Current ID:', process.cwd());
            console.error('Script Dir:', __dirname);
            process.exit(1);
        }

        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const queryInterface = sequelize.getQueryInterface();
        const tableInfo = await queryInterface.describeTable('Bugs');

        if (!tableInfo.type) {
            console.log('Adding "type" column to Bugs table...');
            await queryInterface.addColumn('Bugs', 'type', {
                type: DataTypes.ENUM('Bug', 'Feature Request', 'Improvement', 'Task'),
                defaultValue: 'Bug',
                allowNull: false
            });
            console.log('Column "type" added successfully.');
        } else {
            console.log('Column "type" already exists.');
        }

    } catch (error) {
        console.error('Unable to connect to the database or run migration:', error);
    } finally {
        await sequelize.close();
    }
}

addBugTypeColumn();
