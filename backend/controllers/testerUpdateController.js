const { TesterUpdate, User, Project } = require('../models');

// @desc    Create a new tester update (Note or ProjectFile)
// @route   POST /api/tester-updates
// @access  Private (Tester)
const createTesterUpdate = async (req, res) => {
    try {
        const { userId, projectId, type, content } = req.body;
        const testerId = req.user.id;

        if (!userId || !projectId || !type) {
            return res.status(400).json({ message: 'Missing required fields (userId, projectId, type)' });
        }

        let fileUrl = null;
        if (type === 'ProjectFile' && req.file) {
            fileUrl = `/uploads/${req.file.filename}`;
        }

        const testerUpdate = await TesterUpdate.create({
            testerId,
            userId,
            projectId,
            type,
            content,
            fileUrl
        });

        res.status(201).json(testerUpdate);
    } catch (error) {
        console.error("Error creating tester update:", error);
        res.status(500).json({ message: 'Server error creating tester update' });
    }
};

// @desc    Get all tester updates sent to the logged-in user
// @route   GET /api/tester-updates
// @access  Private (User)
const getTesterUpdatesForUser = async (req, res) => {
    try {
        const userId = req.user.id;

        const updates = await TesterUpdate.findAll({
            where: { userId },
            include: [
                { model: User, as: 'tester', attributes: ['id', 'username', 'email'] },
                { model: Project, as: 'project', attributes: ['id', 'name'] }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json(updates);
    } catch (error) {
        console.error("Error fetching tester updates:", error);
        res.status(500).json({ message: 'Server error fetching tester updates' });
    }
};

// @desc    Get all users with 'User' role (for dropdown)
// @route   GET /api/tester-updates/users
// @access  Private (Tester)
const getAvailableUsers = async (req, res) => {
    try {
        const { Role } = require('../models');
        const userRole = await Role.findOne({ where: { name: 'User' } });

        if (!userRole) return res.status(200).json([]);

        const users = await User.findAll({
            where: { roleId: userRole.id },
            attributes: ['id', 'username', 'email']
        });

        res.status(200).json(users);
    } catch (error) {
        console.error("Error fetching available users:", error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a tester update
// @route   DELETE /api/tester-updates/:id
// @access  Private (User)
const deleteTesterUpdate = async (req, res) => {
    try {
        const updateId = req.params.id;
        const userId = req.user.id;

        const testerUpdate = await TesterUpdate.findByPk(updateId);

        if (!testerUpdate) {
            return res.status(404).json({ message: 'Tester update not found' });
        }

        // Only the user who received it can delete it
        if (testerUpdate.userId !== userId) {
            return res.status(403).json({ message: 'Not authorized to delete this update' });
        }

        // Optionally, we could delete the file from the filesystem here if it's a ProjectFile
        // but for simplicity and audit trails, we'll just delete the DB record.

        await testerUpdate.destroy();

        res.status(200).json({ message: 'Tester update deleted successfully' });
    } catch (error) {
        console.error("Error deleting tester update:", error);
        res.status(500).json({ message: 'Server error deleting tester update' });
    }
};

module.exports = {
    createTesterUpdate,
    getTesterUpdatesForUser,
    getAvailableUsers,
    deleteTesterUpdate
};
