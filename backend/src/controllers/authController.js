import { User } from '../models/User.js';
import { Hospital } from '../models/Hospital.js';
import { generateToken } from '../utils/jwt.js';

// @desc    Auth user & get token
// @route   POST /api/v1/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password.' });
  }

  const user = await User.findOne({ email }).select('+password').populate('hospital');

  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials or user not found.' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    user.loginAttempts = (user.loginAttempts || 0) + 1;
    await user.save();
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  user.loginAttempts = 0;
  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user._id);

  res.json({
    success: true,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      hospital: user.hospital,
      phone: user.phone,
      specialty: user.specialty
    }
  });
};

// @desc    Get current user profile
// @route   GET /api/v1/auth/me
export const getMe = async (req, res) => {
  const user = await User.findById(req.user._id).populate('hospital department');
  res.json({
    success: true,
    user
  });
};

// @desc    Demo switch role (Fast multi-role testing for hospital UAT)
// @route   POST /api/v1/auth/switch-role
export const switchRoleDemo = async (req, res) => {
  const { targetRole } = req.body;
  const user = await User.findOne({ role: targetRole }).populate('hospital');
  
  if (!user) {
    return res.status(404).json({ success: false, message: `No active user found with role ${targetRole}` });
  }

  const token = generateToken(user._id);

  res.json({
    success: true,
    message: `Switched session to ${user.name} (${user.role})`,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      hospital: user.hospital,
      specialty: user.specialty
    }
  });
};
