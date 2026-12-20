const express = require('express');
const studentController = require('../controllers/studentController');
const { authenticateToken, isAdmin, isTeacher, canAccessStudent } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// Routes
router.get('/', isTeacher, studentController.getAllStudents);
router.get('/:id', canAccessStudent, studentController.getStudentById);
router.post('/', isAdmin, studentController.createStudent);
router.put('/:id', canAccessStudent, studentController.updateStudent);
router.delete('/:id', isAdmin, studentController.deleteStudent);

module.exports = router;
