const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Sprint = sequelize.define('Sprint', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    end_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    status: { // e.g., 'Planned', 'Active', 'Completed'
        type: DataTypes.STRING,
        defaultValue: 'Planned'
    }
}, {
    timestamps: true
});

module.exports = Sprint;
