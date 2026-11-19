import { User } from '../models/User.js';
import { Hospital } from '../models/Hospital.js';
import { generateToken } from '../utils/jwt.js';

// @desc    Auth user & get token via Login ID or Email
// @route   POST /api/v1/auth/login
export const login = async (req, res) => {
  const identifier = (req.body.loginId || req.body.email || '').trim();
  const password = req.body.password;

  if (!identifier || !password) {
    return res.status(400).json({ 
      success: false, 
      message: 'Please provide both your Login ID / Email and Password.' 
    });
  }

  // Find user by either email or loginId
  const user = await User.findOne({
    $or: [
      { email: identifier.toLowerCase() },
      { loginId: identifier },
      { phone: identifier }
    ]
  }).select('+password').populate('hospital department');

  if (!user) {
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid Login ID or Password. Please check your credentials.' 
    });
  }

  // Account status check
  if (user.status !== 'ACTIVE') {
    return res.status(403).json({
      success: false,
      message: `Your account is currently ${user.status.toLowerCase()}. Please contact the Hospital Administrator.`
    });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    user.loginAttempts = (user.loginAttempts || 0) + 1;
    await user.save();
    return res.status(401).json({ 
      success: false, 
      message: 'Invalid credentials. Password does not match.' 
    });
  }

  user.loginAttempts = 0;
  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user._id);

  // Return user info with the role securely determined from the database
  res.json({
    success: true,
    message: `Authentication successful. Welcome, ${user.name}!`,
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      loginId: user.loginId || user.email,
      role: user.role, // Determined exclusively by database account
      hospital: user.hospital,
      department: user.department,
      phone: user.phone,
      specialty: user.specialty,
      status: user.status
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

// @desc    Forgot Password Request
// @route   POST /api/v1/auth/forgot-password
export const forgotPassword = async (req, res) => {
  const identifier = (req.body.loginId || req.body.email || '').trim().toLowerCase();
  
  if (!identifier) {
    return res.status(400).json({ success: false, message: 'Please provide your registered Login ID or Email.' });
  }

  const user = await User.findOne({
    $or: [{ email: identifier }, { loginId: identifier }]
  });

  if (!user) {
    // Return friendly generic message for security
    return res.json({ 
      success: true, 
      message: 'If the provided account exists, instructions have been dispatched. Contact IT Support / Hospital Administrator for immediate reset.' 
    });
  }

  res.json({
    success: true,
    message: `Password reset request logged for ${user.name}. Default administrator reset is available via the Admin User Management panel.`
  });
};
