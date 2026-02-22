const { Bug, User, Project, Sprint, AuditLog } = require('../models');

// @desc    Get bug by ID
// @route   GET /api/bugs/:id
// @access  Private
const getBugById = async (req, res) => {
    try {
        console.log(`--- Fetching Bug Details for ID: ${req.params.id} ---`);
        const bug = await Bug.findByPk(req.params.id, {
            include: [
                { model: User, as: 'reporter', attributes: ['username'] },
                { model: User, as: 'assignee', attributes: ['username'] },
                { model: User, as: 'tester', attributes: ['username'] },
                { model: Project, attributes: ['name', 'description', 'file_url', 'start_date', 'end_date'] },
                { model: Sprint, attributes: ['name'] }
            ]
        });
        if (!bug) {
            console.log(`Bug with ID ${req.params.id} NOT FOUND`);
            return res.status(404).json({ message: `Bug with ID ${req.params.id} not found` });
        }
        console.log(`Successfully fetched bug: ${bug.title}`);
        res.json(bug);
    } catch (error) {
        console.error('SERVER ERROR IN getBugById:', error);
        res.status(500).json({
            message: 'Server error while fetching bug details',
            error: error.message
        });
    }
};

// @desc    Get all bugs
// @route   GET /api/bugs
// @access  Private
const getAllBugs = async (req, res) => {
    try {
        const bugs = await Bug.findAll({
            include: [
                { model: User, as: 'reporter', attributes: ['username'] },
                { model: User, as: 'assignee', attributes: ['username'] },
                { model: Project, attributes: ['name'] },
                { model: Sprint, attributes: ['name'] }
            ]
        });
        res.json(bugs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create a bug
// @route   POST /api/bugs
// @access  Private (Tester, User, Admin)
const createBug = async (req, res) => {
    const { title, description, priority, severity, projectId, sprintId, assigneeId, type } = req.body;
    try {
        const bug = await Bug.create({
            title,
            description,
            type: type || 'Bug',
            priority,
            severity,
            projectId,
            sprintId: sprintId || null,
            assigneeId: assigneeId || null,
            reporterId: req.user.id
        });

        // Log creation (Simplified)
        await AuditLog.create({
            action: 'Created',
            bugId: bug.id,
            changedById: req.user.id
        });

        res.status(201).json(bug);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update bug status
// @route   PUT /api/bugs/:id/status
// @access  Private (Tester, Admin)
const updateBugStatus = async (req, res) => {
    const { status } = req.body;
    try {
        const bug = await Bug.findByPk(req.params.id);
        if (!bug) return res.status(404).json({ message: 'Bug not found' });

        const oldStatus = bug.status;
        bug.status = status;
        await bug.save();

        await AuditLog.create({
            action: 'Status Change',
            field_changed: 'status',
            old_value: oldStatus,
            new_value: status,
            bugId: bug.id,
            changedById: req.user.id
        });

        res.json(bug);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Assign bug
// @route   PUT /api/bugs/:id/assign
// @access  Private (Admin)
const assignBug = async (req, res) => {
    const { assigneeId } = req.body;
    try {
        const bug = await Bug.findByPk(req.params.id);
        if (!bug) return res.status(404).json({ message: 'Bug not found' });

        bug.assigneeId = assigneeId;
        await bug.save();

        res.json(bug);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get my bugs
// @route   GET /api/bugs/my-bugs
// @access  Private (Tester, Admin)
const getMyBugs = async (req, res) => {
    try {
        const bugs = await Bug.findAll({
            where: { assigneeId: req.user.id },
            include: [
                { model: Project, attributes: ['name'] },
                { model: Sprint, attributes: ['name'] }
            ]
        });
        res.json(bugs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteBug = async (req, res) => {
    try {
        const bug = await Bug.findByPk(req.params.id);
        if (!bug) return res.status(404).json({ message: 'Bug not found' });

        // Check ownership (or Admin role)
        // Assuming 'Admin' can delete anything, 'User' can only delete their own.
        // We need to check req.user.Role.name, but usually req.user has been populated by authMiddleware.
        // Let's assume req.user.Role exist or we check if req.user.id === bug.reporterId

        // Note: The previous authorize middleware populates req.user. 
        // We should check if Role is available. If not, we might need to fetch it or rely on req.user.id

        const isReporter = bug.reporterId === req.user.id;
        const isAdmin = req.user.Role && req.user.Role.name === 'Admin';

        if (!isReporter && !isAdmin) {
            return res.status(403).json({ message: 'Not authorized to delete this issue' });
        }

        await bug.destroy();

        await AuditLog.create({
            action: 'Deleted',
            bugId: null, // Bug is gone, maybe store ID in details or just leave null
            changedById: req.user.id
        });

        res.json({ message: 'Bug deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getAllBugs,
    createBug,
    updateBugStatus,
    assignBug,
    getMyBugs,
    deleteBug,
    getBugById
};
