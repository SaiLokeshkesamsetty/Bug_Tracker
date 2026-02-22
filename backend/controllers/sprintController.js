
const { Sprint, Bug, Project, User, Role } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all sprints (optionally filtered by project)
// @route   GET /api/sprints
// @access  Private
const getSprints = async (req, res) => {
    try {
        const { projectId } = req.query;
        const whereClause = {};
        if (projectId) {
            whereClause.projectId = projectId;
        }

        const sprints = await Sprint.findAll({
            where: whereClause,
            include: [
                { model: Project, attributes: ['name'] },
                {
                    model: Bug,
                    include: [
                        { model: User, as: 'assignee', attributes: ['username'] },
                        { model: User, as: 'tester', attributes: ['username'] }
                    ]
                }
            ],
            order: [['start_date', 'ASC']]
        });
        res.json(sprints);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create a new sprint
// @route   POST /api/sprints
// @access  Private
const createSprint = async (req, res) => {
    const { name, start_date, end_date, projectId } = req.body;
    try {
        if (!name || !start_date || !end_date || !projectId) {
            return res.status(400).json({ message: 'Please provide all fields' });
        }

        const sprint = await Sprint.create({
            name,
            start_date,
            end_date,
            projectId,
            status: 'Planned'
        });

        res.status(201).json(sprint);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add bug to sprint and assign team
// @route   POST /api/sprints/add-bug
// @access  Private
const addBugToSprint = async (req, res) => {
    const { sprintId, bugId, assigneeId, testerId } = req.body;
    try {
        const bug = await Bug.findByPk(bugId);
        if (!bug) {
            return res.status(404).json({ message: 'Bug not found' });
        }

        const sprint = await Sprint.findByPk(sprintId);
        if (!sprint) {
            return res.status(404).json({ message: 'Sprint not found' });
        }

        // Update bug
        bug.sprintId = sprintId;
        if (assigneeId) bug.assigneeId = assigneeId;
        if (testerId) bug.testerId = testerId;
        bug.status = 'In Progress'; // Automatically move to In Progress if added to sprint? Or keep Open? Let's keep Open or make it 'Planned' if we had that status. 'Open' is fine.

        await bug.save();

        res.json(bug);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get available bugs for a project (Backlog)
// @route   GET /api/sprints/backlog/:projectId
// @access  Private
const getBacklog = async (req, res) => {
    try {
        const { projectId } = req.params;
        const bugs = await Bug.findAll({
            where: {
                projectId,
                sprintId: null, // Not assigned to any sprint
                status: { [Op.not]: 'Closed' }
            }
        });
        res.json(bugs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete a sprint
// @route   DELETE /api/sprints/:id
// @access  Private
const deleteSprint = async (req, res) => {
    try {
        const sprint = await Sprint.findByPk(req.params.id);
        if (!sprint) {
            return res.status(404).json({ message: 'Sprint not found' });
        }

        // Unassign bugs from this sprint
        await Bug.update(
            { sprintId: null, status: 'Open' }, // Reset status to Open if needed, or keep as is? Let's reset to Open if it was 'In Progress' due to sprint.
            { where: { sprintId: sprint.id } }
        );

        await sprint.destroy();
        res.json({ message: 'Sprint removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getSprints,
    createSprint,
    addBugToSprint,
    getBacklog,
    deleteSprint
};
