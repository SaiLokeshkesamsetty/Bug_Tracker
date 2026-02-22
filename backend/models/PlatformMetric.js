const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const PlatformMetric = sequelize.define('PlatformMetric', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    metric_key: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    metric_value: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    }
}, {
    timestamps: true
});

module.exports = PlatformMetric;
