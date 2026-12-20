const express = require('express');
const teacherController = require('../controllers/teacherController');
const { authenticateToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', teacherController.getAllTeachers);
router.get('/:id', teacherController.getTeacherById);
router.post('/', isAdmin, teacherController.createTeacher);
router.put('/:id', teacherController.updateTeacher);
router.delete('/:id', isAdmin, teacherController.deleteTeacher);

module.exports = router;
