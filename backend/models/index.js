const { sequelize } = require('../config/db');

const User = require('./User');
const Role = require('./Role');
const Permission = require('./Permission');
const Project = require('./Project');
const Sprint = require('./Sprint');
const Bug = require('./Bug');
const AuditLog = require('./AuditLog');
const TesterUpdate = require('./TesterUpdate');
const PlatformMetric = require('./PlatformMetric');

// User & Role
Role.hasMany(User, { foreignKey: 'roleId' });
User.belongsTo(Role, { foreignKey: 'roleId' });

// Role & Permission (Many-to-Many)
Role.belongsToMany(Permission, { through: 'RolePermissions' });
Permission.belongsToMany(Role, { through: 'RolePermissions' });

// Project & User (Manager)
User.hasMany(Project, { foreignKey: 'managerId', as: 'managedProjects' });
Project.belongsTo(User, { foreignKey: 'managerId', as: 'manager' });

// Project & User (Team Members - Many-to-Many)
// We need a junction table for Project Members
const ProjectMembers = sequelize.define('ProjectMembers', {}, { timestamps: false });
Project.belongsToMany(User, { through: ProjectMembers, as: 'members' });
User.belongsToMany(Project, { through: ProjectMembers, as: 'projects' });

// Project & Sprint
Project.hasMany(Sprint, { foreignKey: 'projectId' });
Sprint.belongsTo(Project, { foreignKey: 'projectId' });

// Bug Associations
Project.hasMany(Bug, { foreignKey: 'projectId' });
Bug.belongsTo(Project, { foreignKey: 'projectId' });

Sprint.hasMany(Bug, { foreignKey: 'sprintId' });
Bug.belongsTo(Sprint, { foreignKey: 'sprintId' });

User.hasMany(Bug, { foreignKey: 'reporterId', as: 'reportedBugs' });
Bug.belongsTo(User, { foreignKey: 'reporterId', as: 'reporter' });

User.hasMany(Bug, { foreignKey: 'assigneeId', as: 'assignedBugs' });
Bug.belongsTo(User, { foreignKey: 'assigneeId', as: 'assignee' });

User.hasMany(Bug, { foreignKey: 'testerId', as: 'testedBugs' });
Bug.belongsTo(User, { foreignKey: 'testerId', as: 'tester' });

// Audit Logs
Bug.hasMany(AuditLog, { foreignKey: 'bugId' });
AuditLog.belongsTo(Bug, { foreignKey: 'bugId' });

User.hasMany(AuditLog, { foreignKey: 'changedById' });
AuditLog.belongsTo(User, { foreignKey: 'changedById', as: 'changedBy' });

// Tester Updates
TesterUpdate.belongsTo(User, { foreignKey: 'testerId', as: 'tester' });
TesterUpdate.belongsTo(User, { foreignKey: 'userId', as: 'user' });
TesterUpdate.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });
User.hasMany(TesterUpdate, { foreignKey: 'userId', as: 'receivedUpdates' });
User.hasMany(TesterUpdate, { foreignKey: 'testerId', as: 'sentUpdates' });
Project.hasMany(TesterUpdate, { foreignKey: 'projectId' });

module.exports = {
    sequelize,
    User,
    Role,
    Permission,
    Project,
    Sprint,
    Bug,
    AuditLog,
    ProjectMembers,
    TesterUpdate,
    PlatformMetric
};
