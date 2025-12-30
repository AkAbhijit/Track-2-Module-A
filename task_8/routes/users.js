const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');

const router = express.Router();

// POST /api/users
router.post('/', async (req, res) => {
  const { name, email, password, mobile } = req.body || {};

  if (!name || !email || !password || !mobile) {
    return res.status(501).json({ success: false, message: 'All fields are mandatory' });
  }

  if (String(password).length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  const mobileStr = String(mobile).trim();
  if (!/^[0-9]{10}$/.test(mobileStr)) {
    return res.status(400).json({ success: false, message: 'Mobile must be exactly 10 digits' });
  }

  try {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already in use' });
    }

    // Hash password
    const saltRounds = 10;
    const hashed = await bcrypt.hash(password, saltRounds);

    const user = new User({
      name,
      email: email.toLowerCase(),
      password: hashed,
      mobile: mobileStr,
    });

    await user.save();

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
      },
    });
  } catch (err) {
    console.error('Error creating user:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
