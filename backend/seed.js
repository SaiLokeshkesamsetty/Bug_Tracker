const { sequelize, Role, User, Permission } = require('./models');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
    try {
        await sequelize.sync({ force: true }); // WARNING: This drops all tables
        console.log('Database synced.');

        // 1. Create Roles
        const roles = await Role.bulkCreate([
            { name: 'Admin', description: 'Full system access' },
            { name: 'Developer', description: 'Can manage assigned bugs and view projects' },
            { name: 'Tester', description: 'Can report and verify bugs' },
            { name: 'User', description: 'Can report issues' }
        ]);

        const adminRole = roles[0];
        const devRole = roles[1];
        const testerRole = roles[2];
        const userRole = roles[3];

        // 2. Create Permissions (Basic examples)
        const permissions = await Permission.bulkCreate([
            { name: 'manage_users', description: 'Create, edit, delete users' },
            { name: 'manage_projects', description: 'Create, edit, delete projects' },
            { name: 'manage_sprints', description: 'Create, edit, delete sprints' },
            { name: 'assign_bugs', description: 'Assign bugs to developers' },
            { name: 'report_bug', description: 'Report a new bug' },
            { name: 'update_bug_status', description: 'Change bug status' }
        ]);

        // 3. Assign Permissions to Roles (Simplified)
        await adminRole.addPermissions(permissions); // Admin gets all
        await devRole.addPermissions([permissions[5]]); // Update status
        await testerRole.addPermissions([permissions[4], permissions[5]]); // Report, Update status
        await userRole.addPermissions([permissions[4]]); // Report only

        // 4. Create Admin User
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        await User.create({
            username: 'admin',
            email: 'admin@bugtracker.com',
            password_hash: hashedPassword,
            roleId: adminRole.id
        });

        console.log('Database seeded successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
