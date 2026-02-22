const express = require('express');
const cors = require('cors');
const { connectDB, sequelize } = require('./config/db');
require('dotenv').config();

const path = require('path');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Request Logger
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Database Connection
connectDB();

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/bugs', require('./routes/bugRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/sprints', require('./routes/sprintRoutes'));
app.use('/api/tests', require('./routes/testRoutes'));
app.use('/api/tester-updates', require('./routes/testerUpdateRoutes'));




// Sync Database (Force: false means it won't drop tables)
// In production, use migrations instead of sync
sequelize.sync({ force: false }).then(async () => {
    console.log('Database synced');

    // Seed Roles
    const Role = require('./models/Role');
    const roles = ['Admin', 'Tester', 'User'];

    for (const roleName of roles) {
        const role = await Role.findOne({ where: { name: roleName } });
        if (!role) {
            await Role.create({ name: roleName });
            console.log(`Role ${roleName} created`);
        }
    }
});

// Routes Placeholder
app.get('/', (req, res) => {
    res.send('BugTracker API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('====================================');
    console.log('   BUGTRACKER SERVER - VERSION 3.1 - RESTRICTED USER PROJECT CREATION  ');
    console.log('   (If you see this, the server has updated)');
    console.log('====================================');
});
