const { User, Role, Project, Bug, Sprint } = require('../models');
const bcrypt = require('bcryptjs');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password_hash'] },
            include: [{ model: Role }]
        });
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create a user
// @route   POST /api/admin/create-user
// @access  Private (Admin only)
const createUser = async (req, res) => {
    const { username, email, password, role } = req.body;
    try {
        if (!username || !email || !password || !role) {
            return res.status(400).json({ message: 'Please add all fields' });
        }

        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const roleObj = await Role.findOne({ where: { name: role } });
        if (!roleObj) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            username,
            email,
            password_hash: hashedPassword,
            roleId: roleObj.id
        });

        res.status(201).json({
            _id: user.id,
            username: user.username,
            email: user.email,
            role: role
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update user
// @route   PUT /api/admin/update-user/:id
// @access  Private (Admin only)
const updateUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.username = req.body.username || user.username;
        user.email = req.body.email || user.email;
        user.is_active = req.body.is_active !== undefined ? req.body.is_active : user.is_active;

        if (req.body.role) {
            const roleObj = await Role.findOne({ where: { name: req.body.role } });
            if (roleObj) user.roleId = roleObj.id;
        }

        if (req.body.password) {
            const salt = await bcrypt.genSalt(10);
            user.password_hash = await bcrypt.hash(req.body.password, salt);
        }

        await user.save();
        res.json({ message: 'User updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete user
// @route   DELETE /api/admin/delete-user/:id
// @access  Private (Admin only)
const deleteUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        await user.destroy();
        res.json({ message: 'User removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get system metrics
// @route   GET /api/admin/system-metrics
// @access  Private (Admin only)
const getSystemMetrics = async (req, res) => {
    try {
        const { sequelize } = require('../models');
        const { Op } = require('sequelize');

        const [userCount, projectCount, bugCount] = await Promise.all([
            User.count(),
            Project.count(),
            Bug.count()
        ]);

        // Bug distribution by Status
        const bugStatusStats = await Bug.findAll({
            attributes: ['status', [sequelize.fn('COUNT', sequelize.col('status')), 'count']],
            group: ['status']
        });

        // Bug distribution by Priority
        const bugPriorityStats = await Bug.findAll({
            attributes: ['priority', [sequelize.fn('COUNT', sequelize.col('priority')), 'count']],
            group: ['priority']
        });

        // Bug distribution by Severity
        const bugSeverityStats = await Bug.findAll({
            attributes: ['severity', [sequelize.fn('COUNT', sequelize.col('severity')), 'count']],
            group: ['severity']
        });

        // Recent activity (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentActivity = await Bug.findAll({
            attributes: [
                [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            where: {
                createdAt: { [Op.gte]: sevenDaysAgo }
            },
            group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
            order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'ASC']]
        });

        // Map recent activity to a predictable structure for charts
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateString = d.toISOString().split('T')[0];
            const existing = recentActivity.find(a => a.dataValues.date === dateString);
            last7Days.push({
                name: d.toLocaleDateString('en-US', { weekday: 'short' }),
                bugs: existing ? existing.dataValues.count : 0,
                // We could also count resolved here if we wanted more detail
            });
        }

        // Top Reporters
        const topReporters = await Bug.findAll({
            attributes: ['reporterId', [sequelize.fn('COUNT', sequelize.col('Bug.id')), 'count']],
            include: [{ model: User, as: 'reporter', attributes: ['username'] }],
            group: ['reporterId', 'reporter.id'],
            order: [[sequelize.literal('count'), 'DESC']],
            limit: 5
        });

        res.json({
            users: userCount,
            projects: projectCount,
            bugs: bugCount,
            bugDistribution: bugStatusStats,
            priorityDistribution: bugPriorityStats,
            severityDistribution: bugSeverityStats,
            activityData: last7Days,
            topReporters
        });
    } catch (error) {
        console.error("System Metrics Error:", error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get all bugs reported by standard Users
// @route   GET /api/admin/user-bugs
// @access  Private (Admin only)
const getUserBugs = async (req, res) => {
    try {
        const userRole = await Role.findOne({ where: { name: 'User' } });
        if (!userRole) {
            return res.status(500).json({ message: 'User role not found in system' });
        }

        const bugs = await Bug.findAll({
            include: [
                {
                    model: User,
                    as: 'reporter',
                    attributes: ['id', 'username', 'email'],
                    where: { roleId: userRole.id }
                },
                { model: User, as: 'assignee', attributes: ['id', 'username'] },
                { model: User, as: 'tester', attributes: ['id', 'username'] },
                { model: Project, attributes: ['id', 'name'] },
                { model: Sprint, attributes: ['id', 'name'] }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.json(bugs);
    } catch (error) {
        console.error("Error fetching user bugs for admin:", error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get critical bugs reported by standard Users
// @route   GET /api/admin/user-critical-bugs
// @access  Private (Admin only)
const getCriticalUserBugs = async (req, res) => {
    try {
        const { Op } = require('sequelize');
        const userRole = await Role.findOne({ where: { name: 'User' } });

        if (!userRole) {
            return res.status(500).json({ message: 'User role not found in system' });
        }

        const criticalBugs = await Bug.findAll({
            where: {
                severity: {
                    [Op.or]: ['High', 'Critical']
                }
            },
            include: [
                {
                    model: User,
                    as: 'reporter',
                    attributes: ['id', 'username', 'email'],
                    where: { roleId: userRole.id }
                },
                { model: User, as: 'assignee', attributes: ['id', 'username'] },
                { model: User, as: 'tester', attributes: ['id', 'username'] },
                { model: Project, attributes: ['id', 'name'] }
            ],
            order: [
                // Order by actual severity (Critical first, then High)
                // Assuming status could be another ordering factor
                ['createdAt', 'DESC']
            ]
        });

        res.json(criticalBugs);
    } catch (error) {
        console.error("Error fetching critical user bugs for admin:", error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getAllUsers,
    createUser,
    updateUser,
    deleteUser,
    getSystemMetrics,
    getUserBugs,
    getCriticalUserBugs
};
