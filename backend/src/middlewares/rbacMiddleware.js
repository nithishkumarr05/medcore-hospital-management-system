export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthenticated user.' });
    }

    // Super Admin has access to all modules and configurations
    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role [${req.user.role}] does not have permission to access this resource.`
      });
    }

    next();
  };
};

export const requireHospital = (req, res, next) => {
  if (req.user.role === 'SUPER_ADMIN') {
    return next();
  }
  if (!req.user.hospital) {
    return res.status(400).json({
      success: false,
      message: 'User is not assigned to any hospital organization.'
    });
  }
  next();
};
