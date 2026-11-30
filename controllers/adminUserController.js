const bcrypt = require('bcrypt');
const User = require('../models/User');

const ALLOWED_GROUPS = ['Red', 'Yellow', 'Red Guest', 'Yellow Guest'];

const normalizeTicket = (ticketNumber) => {
  if (typeof ticketNumber !== 'string') return '';
  return ticketNumber.trim();
};

const normalizeGroup = (group) => {
  if (typeof group !== 'string') return null;
  const trimmed = group.trim();
  return ALLOWED_GROUPS.includes(trimmed) ? trimmed : null;
};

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
    if (!req.user || req.user.userType !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admins only.' });
    }

    const { firstName, lastName, email, password, userType, group, memberStatus, ticketNumber } = req.body;

    if (!firstName || !lastName || !email) {
      return res.status(400).json({ message: 'First name, last name, and email are required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ message: 'Email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password || 'KpopCebu123!', 10);
    const created = await User.create({
      firstName: String(firstName).trim(),
      lastName: String(lastName).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      userType: userType === 'admin' ? 'admin' : 'user',
      group: normalizeGroup(group),
      memberStatus: memberStatus === 'active' ? 'active' : 'inactive',
      ticketNumber: normalizeTicket(ticketNumber)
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
    if (!req.user || req.user.userType !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admins only.' });
    }

    const { firstName, lastName, email, password, userType, group, memberStatus, ticketNumber } = req.body;

    const updates = {};
    if (firstName !== undefined) updates.firstName = String(firstName).trim();
    if (lastName !== undefined) updates.lastName = String(lastName).trim();
    if (email !== undefined) updates.email = String(email).trim().toLowerCase();
    if (userType !== undefined) updates.userType = userType === 'admin' ? 'admin' : 'user';
    if (group !== undefined) updates.group = normalizeGroup(group);
    if (memberStatus !== undefined) updates.memberStatus = memberStatus === 'active' ? 'active' : 'inactive';
    if (ticketNumber !== undefined) updates.ticketNumber = normalizeTicket(ticketNumber);

    if (password && String(password).trim() !== '') {
      updates.password = await bcrypt.hash(String(password), 10);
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
    if (!req.user || req.user.userType !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admins only.' });
    }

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