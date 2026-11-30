const bcrypt = require('bcryptjs');
const User = require('../models/User');

// GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ _id: -1 });
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load users', error: err.message });
  }
};

// POST /api/admin/users
exports.createUser = async (req, res) => {
  try {
    const { firstName, lastName, email, password, userType, memberStatus, ticketNumber } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password || 'KpopCebu123!', 10);
    const created = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      userType: userType || 'user',
      memberStatus: memberStatus || 'inactive',
      ticketNumber: ticketNumber || ''
    });

    const safeUser = created.toObject();
    delete safeUser.password;
    res.status(201).json(safeUser);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create user', error: err.message });
  }
};

// PUT /api/admin/users/:id
exports.updateUser = async (req, res) => {
  try {
    const { firstName, lastName, email, password, userType, memberStatus, ticketNumber } = req.body;

    const updates = {
      firstName,
      lastName,
      email,
      userType,
      memberStatus,
      ticketNumber
    };

    if (password && password.trim() !== '') {
      updates.password = await bcrypt.hash(password, 10);
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updated) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update user', error: err.message });
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    if (req.user.id === req.params.id) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }

    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.status(200).json({ message: 'User deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete user', error: err.message });
  }
};