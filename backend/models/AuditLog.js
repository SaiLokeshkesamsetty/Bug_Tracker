const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const AuditLog = sequelize.define('AuditLog', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    action: {
        type: DataTypes.STRING, // e.g., 'Status Change', 'Comment', 'Edit'
        allowNull: false
    },
    field_changed: {
        type: DataTypes.STRING,
        allowNull: true
    },
    old_value: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    new_value: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    // Associations: Bug, User (who made the change)
}, {
    timestamps: true
});

module.exports = AuditLog;
