
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const { sequelize } = require('./config/db');
const { DataTypes } = require('sequelize');

async function addTesterIdColumn() {
    try {
        if (!process.env.DB_USER) {
            console.error('Error: DB_USER is not set. Environment variables might not be loaded.');
            process.exit(1);
        }

        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const queryInterface = sequelize.getQueryInterface();
        const tableInfo = await queryInterface.describeTable('Bugs');

        if (!tableInfo.testerId) {
            console.log('Adding "testerId" column to Bugs table...');
            await queryInterface.addColumn('Bugs', 'testerId', {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: {
                    model: 'Users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'SET NULL'
            });
            console.log('Column "testerId" added successfully.');
        } else {
            console.log('Column "testerId" already exists.');
        }

    } catch (error) {
        console.error('Unable to connect to the database or run migration:', error);
    } finally {
        await sequelize.close();
    }
}

addTesterIdColumn();
