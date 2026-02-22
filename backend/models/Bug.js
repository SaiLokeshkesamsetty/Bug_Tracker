const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Bug = sequelize.define('Bug', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM('Bug', 'Feature Request', 'Improvement', 'Task'),
        defaultValue: 'Bug'
    },
    status: {
        type: DataTypes.ENUM('To Do', 'In Progress', 'In Review', 'Fixed', 'Open', 'Closed'),
        defaultValue: 'To Do'
    },
    priority: {
        type: DataTypes.ENUM('Low', 'Medium', 'High', 'Critical'),
        defaultValue: 'Medium'
    },
    severity: {
        type: DataTypes.ENUM('Low', 'Minor', 'Major', 'Critical', 'Blocker'),
        defaultValue: 'Minor'
    },
    // We will use associations for reporter, assignee, project, sprint
    // testerId will be handled by association 'tester'
}, {
    timestamps: true
});

module.exports = Bug;
