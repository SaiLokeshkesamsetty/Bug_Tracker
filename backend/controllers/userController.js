const { Bug, User, AuditLog, Project } = require('../models');
const { sequelize } = require('../config/db');
const { Op } = require('sequelize');

// @desc    Get reported bugs (for Tester/User)
// @route   GET /api/users/reported-bugs
// @access  Private (Tester, User)
const getReportedBugs = async (req, res) => {
    try {
        console.log(`Fetching reported bugs for User ID: ${req.user.id}`);
        const bugs = await Bug.findAll({
            where: {
                [Op.or]: [
                    { reporterId: req.user.id },
                    { testerId: req.user.id },
                    { assigneeId: req.user.id }
                ]
            },
            include: [
                { model: Project, attributes: ['name'] },
                { model: User, as: 'assignee', attributes: ['username'] },
                { model: User, as: 'tester', attributes: ['username'] }
            ],
            order: [['updatedAt', 'DESC']]
        });
        console.log(`Found ${bugs.length} bugs for User ID: ${req.user.id}`);
        res.json(bugs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get dashboard metrics for Tester
// @route   GET /api/users/tester-metrics
// @access  Private (Tester)
const getTesterMetrics = async (req, res) => {
    try {
        const reportedCount = await Bug.count({ where: { reporterId: req.user.id } });
        // Example: Count bugs verified by this tester (needs AuditLog analysis or specific field)
        // For now, let's just return reported bugs and maybe open bugs count
        const openBugs = await Bug.count({ where: { reporterId: req.user.id, status: 'Open' } });

        res.json({
            reported: reportedCount,
            open: openBugs
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get bugs assigned to Tester
// @route   GET /api/users/tester-assignments
// @access  Private (Tester)
const getTesterAssignments = async (req, res) => {
    try {
        const bugs = await Bug.findAll({
            where: { testerId: req.user.id },
            include: [
                { model: Project, attributes: ['name'] },
                { model: User, as: 'assignee', attributes: ['username'] },
                { model: User, as: 'reporter', attributes: ['username'] }
            ],
            order: [['updatedAt', 'DESC']]
        });
        res.json(bugs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getReportedBugs,
    getTesterMetrics,
    getTesterAssignments
};
