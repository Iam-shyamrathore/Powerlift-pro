const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { validateRegistration, validateLogin } = require('../middleware/validation');
const { calculateWeightCategory } = require('../utils/weightClasses');
const { protect } = require('../middleware/auth'); // Import the protect middleware

// Helper function to generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', validateRegistration, async (req, res) => {
    const { username, email, password, bodyweight } = req.body;

    try {
        // Check if user already exists
        const userExists = await User.findOne({ $or: [{ email }, { username }] });
        if (userExists) {
            return res.status(400).json({ error: 'User with that email or username already exists' });
        }

        // Calculate weight class
        const weightClass = calculateWeightCategory(bodyweight);

        // Create new user
        const user = await User.create({
            username,
            email,
            password,
            bodyweight,
            weightClass,
        });

        // Generate token and send response
        const token = generateToken(user._id);
        res.status(201).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                bodyweight: user.bodyweight,
                weightClass: user.weightClass,
            },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error during registration' });
    }
});

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and get token
 * @access  Public
 */
router.post('/login', validateLogin, async (req, res) => {
    const { email, password } = req.body;

    try {
        // Check for user
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate token and send response
        const token = generateToken(user._id);
        res.status(200).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                bodyweight: user.bodyweight,
                weightClass: user.weightClass,
            },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error during login' });
    }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current logged in user's data
 * @access  Private
 */
router.get('/me', protect, async (req, res) => {
    // The user object is attached to the request in the 'protect' middleware.
    // We can send it back in the response.
    try {
        // req.user is available here
        res.status(200).json(req.user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server error fetching user data' });
    }
});


module.exports = router;

