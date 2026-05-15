import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

const router = express.Router();

// =======================
// AGENT SIGNUP
// =======================
router.post('/signup', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email is already registered' });
    }

    // Hash the password securely
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create the new user. We force the role to 'agent' per requirements.
    const newUser = new User({
      email,
      password: hashedPassword,
      role: 'agent'
    });

    await newUser.save();

    res.status(201).json({ success: true, message: 'Agent registered successfully. You can now login.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error during signup', error: error.message });
  }
});

// =======================
// LOGIN (Agents & Admin)
// =======================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    // Verify user exists in the database
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if the password is correct
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'supersecretjwt',
      { expiresIn: '1d' } // Token expires in 1 day
    );

    res.json({ success: true, token, email: user.email, role: user.role });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error during login', error: error.message });
  }
});

export default router;
