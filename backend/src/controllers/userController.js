import { User } from '../models/User.js';
import bcrypt from 'bcryptjs';

export const getUsers = async (req, res) => {
  const { role, department, status, search } = req.query;
  const query = {};
  if (req.hospitalId && req.user.role !== 'SUPER_ADMIN') {
    query.hospital = req.hospitalId;
  }
  if (role) query.role = role;
  if (department) query.department = department;
  if (status) query.status = status;

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { loginId: { $regex: search, $options: 'i' } }
    ];
  }

  const users = await User.find(query).populate('hospital department').select('-password').sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, data: users });
};

export const getDoctors = async (req, res) => {
  const query = { role: 'DOCTOR' };
  if (req.hospitalId && req.user.role !== 'SUPER_ADMIN') {
    query.hospital = req.hospitalId;
  }

  const doctors = await User.find(query).populate('department').select('-password');
  res.json({ success: true, count: doctors.length, data: doctors });
};

export const createUser = async (req, res) => {
  const hospital = req.hospitalId || req.body.hospital;
  const targetRole = req.body.role;

  // Security check: Only Super Admin can create Super Admin or Hospital Admin
  if (['SUPER_ADMIN', 'HOSPITAL_ADMIN'].includes(targetRole) && req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Only Super Administrators can create Administrator accounts.'
    });
  }

  // Duplicate email / loginId check
  const existingUser = await User.findOne({
    $or: [
      { email: req.body.email.toLowerCase() },
      ...(req.body.loginId ? [{ loginId: req.body.loginId }] : [])
    ]
  });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: `User with this email or Login ID already exists (${existingUser.email}).`
    });
  }

  const password = req.body.password || 'password123';
  const loginId = req.body.loginId || req.body.email.split('@')[0];

  const user = await User.create({
    ...req.body,
    loginId,
    password,
    hospital,
    status: req.body.status || 'ACTIVE'
  });

  res.status(201).json({
    success: true,
    message: `Account created for ${user.name} with role ${user.role}`,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      loginId: user.loginId,
      role: user.role,
      specialty: user.specialty,
      status: user.status
    }
  });
};

export const updateUser = async (req, res) => {
  const targetUserId = req.params.id;

  const existingTarget = await User.findById(targetUserId);
  if (!existingTarget) {
    return res.status(404).json({ success: false, message: 'User account not found.' });
  }

  // Only Super Admin may modify Super Admin or Hospital Admin accounts
  if (['SUPER_ADMIN', 'HOSPITAL_ADMIN'].includes(existingTarget.role) && req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Only Super Administrators can modify Administrator accounts.'
    });
  }

  // Prevent users from elevating or altering their own assigned role!
  if (req.user._id.toString() === targetUserId && req.body.role && req.body.role !== req.user.role) {
    return res.status(403).json({
      success: false,
      message: 'Security policy violation: Users cannot modify their own assigned role.'
    });
  }

  const updates = { ...req.body };
  // If password update requested directly, hash it
  if (updates.password) {
    const salt = await bcrypt.genSalt(10);
    updates.password = await bcrypt.hash(updates.password, salt);
  }

  const user = await User.findByIdAndUpdate(targetUserId, updates, { new: true, runValidators: true }).select('-password');
  res.json({ success: true, message: 'User updated successfully.', data: user });
};

// Admin reset password for staff
export const resetUserPassword = async (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User account not found.' });
  }

  if (['SUPER_ADMIN', 'HOSPITAL_ADMIN'].includes(user.role) && req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Only Super Administrators can reset Administrator passwords.'
    });
  }

  user.password = newPassword;
  user.loginAttempts = 0;
  await user.save();

  res.json({ success: true, message: `Password reset successfully for ${user.name}.` });
};
