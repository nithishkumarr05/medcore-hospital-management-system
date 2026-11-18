import { User } from '../models/User.js';

export const getUsers = async (req, res) => {
  const { role, department } = req.query;
  const query = {};
  if (req.hospitalId) query.hospital = req.hospitalId;
  if (role) query.role = role;
  if (department) query.department = department;

  const users = await User.find(query).populate('hospital department').select('-password');
  res.json({ success: true, count: users.length, data: users });
};

export const getDoctors = async (req, res) => {
  const query = { role: 'DOCTOR' };
  if (req.hospitalId) query.hospital = req.hospitalId;

  const doctors = await User.find(query).populate('department').select('-password');
  res.json({ success: true, count: doctors.length, data: doctors });
};

export const createUser = async (req, res) => {
  const hospital = req.hospitalId || req.body.hospital;
  const user = await User.create({
    ...req.body,
    hospital
  });

  res.status(201).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      specialty: user.specialty
    }
  });
};

export const updateUser = async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
  res.json({ success: true, data: user });
};
