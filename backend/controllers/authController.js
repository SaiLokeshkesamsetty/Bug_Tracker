const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User, Role } = require('../models');
require('dotenv').config();

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { username, email, password, role } = req.body;

    try {
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Please add all fields' });
        }

        // Check if user exists
        const userExists = await User.findOne({ where: { email } });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Default role to User if not specified (or protect this route to only Admin can assign specific roles)
        // For now, let's allow assigning roles for simplicity in testing, or default to User
        let roleId;
        if (role) {
            const roleObj = await Role.findOne({ where: { name: role } });
            if (roleObj) roleId = roleObj.id;
        }

        if (!roleId) {
            const userRole = await Role.findOne({ where: { name: 'User' } });
            roleId = userRole.id;
        }

        // Create user
        const user = await User.create({
            username,
            email,
            password_hash: hashedPassword,
            roleId
        });

        if (user) {
            res.status(201).json({
                _id: user.id,
                username: user.username,
                email: user.email,
                role: role || 'User',
                token: generateToken(user.id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    const { identifier, password, role } = req.body; // identifier can be email or username

    try {
        if (!identifier || !password || !role) {
            return res.status(400).json({ message: 'Please provide all fields' });
        }

        // Check for user by email OR username
        const { Op } = require('sequelize');
        const user = await User.findOne({
            where: {
                [Op.or]: [
                    { email: identifier },
                    { username: identifier }
                ]
            },
            include: [{ model: Role }]
        });

        if (user && (await bcrypt.compare(password, user.password_hash))) {
            // Verify Role
            if (user.Role.name !== role) {
                return res.status(401).json({ message: `Access denied. You are not a ${role}.` });
            }

            res.json({
                _id: user.id,
                username: user.username,
                email: user.email,
                role: user.Role.name,
                token: generateToken(user.id),
            });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    res.status(200).json(req.user);
};

// @desc    Get team members (Developers and Testers)
// @route   GET /api/auth/team
// @access  Private
const getTeamMembers = async (req, res) => {
    try {
        const { Op } = require('sequelize');
        const users = await User.findAll({
            attributes: ['id', 'username', 'email'],
            include: [{
                model: Role,
                where: {
                    name: 'Tester'
                },
                attributes: ['name']
            }]
        });
        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getMe,
    getTeamMembers
};
