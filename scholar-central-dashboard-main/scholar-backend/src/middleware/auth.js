const { verifyToken } = require('../config/jwt');
const { User } = require('../models');

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    // Verify token
    const decoded = verifyToken(token);
    
    // Get user from database
    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

// Middleware to check if user is Admin
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'Admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin role required.'
    });
  }
  next();
};

// Middleware to check if user is Teacher
const isTeacher = (req, res, next) => {
  if (!['Admin', 'Teacher'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Teacher role required.'
    });
  }
  next();
};

// Middleware to check if user is Student
const isStudent = (req, res, next) => {
  if (!['Admin', 'Teacher', 'Student'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Student role required.'
    });
  }
  next();
};

// Middleware to check if user is Parent
const isParent = (req, res, next) => {
  if (!['Admin', 'Teacher', 'Parent'].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Parent role required.'
    });
  }
  next();
};

// Middleware to check if user can access student data
const canAccessStudent = (req, res, next) => {
  const { role } = req.user;
  const studentId = req.params.id || req.body.studentId;

  if (role === 'Admin' || role === 'Teacher') {
    return next();
  }

  if (role === 'Student' && req.user.id == studentId) {
    return next();
  }

  if (role === 'Parent') {
    // TODO: Implement parent-student relationship check
    // For now, allow access (should be implemented with proper relationship)
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Access denied to student data'
  });
};

module.exports = {
  authenticateToken,
  isAdmin,
  isTeacher,
  isStudent,
  isParent,
  canAccessStudent
};
