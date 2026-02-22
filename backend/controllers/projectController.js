const { Project, User, Sprint, Bug, ProjectMembers } = require('../models');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
const getAllProjects = async (req, res) => {
    try {
        const projects = await Project.findAll({
            include: [
                { model: User, as: 'manager', attributes: ['id', 'username'] },
                { model: User, as: 'members', attributes: ['id', 'username'] }
            ]
        });
        res.json(projects);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create a project
// @route   POST /api/projects
// @access  Private (Admin only)
const createProject = async (req, res) => {
    // Dates are optional, file is optional
    const { name, description, managerId, startDate, endDate } = req.body;
    let fileUrl = null;

    if (req.file) {
        fileUrl = req.file.path.replace(/\\/g, '/'); // Normalize path
    }

    try {
        const project = await Project.create({
            name,
            description,
            managerId,
            start_date: startDate || null, // Optional
            end_date: endDate || null,     // Optional
            file_url: fileUrl              // Optional
        });
        res.status(201).json(project);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Admin/Manager)
const updateProject = async (req, res) => {
    try {
        const project = await Project.findByPk(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        await project.update(req.body);
        res.json(project);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Admin only)
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findByPk(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        console.log('--- Delete Project Debug ---');
        console.log('User Role:', req.user.Role.name);
        console.log('Project Manager ID:', project.managerId);
        console.log('Request User ID:', req.user.id);

        if (req.user.Role.name === 'User' && project.managerId !== req.user.id) {
            console.log('Deletion Denied: User is not manager');
            return res.status(403).json({ message: 'Not authorized to delete this project' });
        }

        await project.destroy();
        console.log('Project Deleted Successfully');
        res.json({ message: 'Project deleted' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private (Admin/Manager)
const addProjectMember = async (req, res) => {
    const { userId } = req.body;
    try {
        const project = await Project.findByPk(req.params.id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        await project.addMember(user);
        res.json({ message: 'Member added to project' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Create Sprint
// @route   POST /api/projects/:id/sprints
// @access  Private (Admin/Manager)
const createSprint = async (req, res) => {
    const { name, startDate, endDate } = req.body;
    try {
        const sprint = await Sprint.create({
            name,
            start_date: startDate,
            end_date: endDate,
            projectId: req.params.id
        });
        res.status(201).json(sprint);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getAllProjects,
    createProject,
    updateProject,
    deleteProject,
    addProjectMember,
    createSprint
};
