const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { validateRegistration, validateLogin } = require('../middleware/validation');
const router = express.Router();

// Register
router.post('/register', validateRegistration, async (req, res, next) => {
  try {
    const { username, email, password, firstName, lastName, bodyWeight, dateOfBirth } = req.body;
    
    // Check if user exists
    const existingUser = await User.findOne({ 
      where: { 
        $or: [{ email }, { username }] 
      } 
    });
    
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    // Calculate weight category
    const weightCategory = calculateWeightCategory(bodyWeight);
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Create user
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      firstName,
      lastName,
      bodyWeight,
      weightCategory,
      dateOfBirth
    });
    
    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );
    
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        weightCategory: user.weightCategory
      }
    });
  } catch (error) {
    next(error);
  }
});

// Login
router.post('/login', validateLogin, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );
    
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        weightCategory: user.weightCategory
      }
    });
  } catch (error) {
    next(error);
  }
});

// Helper function
function calculateWeightCategory(bodyWeight) {
  if (bodyWeight <= 59) return '59';
  if (bodyWeight <= 66) return '66';
  if (bodyWeight <= 74) return '74';
  if (bodyWeight <= 83) return '83';
  if (bodyWeight <= 93) return '93';
  if (bodyWeight <= 105) return '105';
  if (bodyWeight <= 120) return '120';
  return '120+';
}

module.exports = router;