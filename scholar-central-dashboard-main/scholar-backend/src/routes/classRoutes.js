const express = require('express');
const classController = require('../controllers/classController');
const { authenticateToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', classController.getAllClasses);
router.get('/:id', classController.getClassById);
router.post('/', isAdmin, classController.createClass);
router.put('/:id', classController.updateClass);
router.delete('/:id', isAdmin, classController.deleteClass);

module.exports = router;
