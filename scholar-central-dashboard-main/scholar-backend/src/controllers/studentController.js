const { Student, User, Class } = require('../models');

const studentController = {
  async getAllStudents(req, res) {
    try {
      const students = await Student.findAll({
        include: [
          { model: User, as: 'user', attributes: ['id', 'name', 'email', 'role'] },
          { model: Class, as: 'class', attributes: ['id', 'name', 'grade', 'section'] }
        ],
        order: [['createdAt', 'DESC']]
      });

      res.json({
        success: true,
        data: students
      });
    } catch (error) {
      console.error('Get students error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async getStudentById(req, res) {
    try {
      const { id } = req.params;
      const student = await Student.findByPk(id, {
        include: [
          { model: User, as: 'user', attributes: ['id', 'name', 'email', 'role'] },
          { model: Class, as: 'class', attributes: ['id', 'name', 'grade', 'section'] }
        ]
      });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }

      res.json({
        success: true,
        data: student
      });
    } catch (error) {
      console.error('Get student error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async createStudent(req, res) {
    try {
      const studentData = req.body;
      const student = await Student.create(studentData);

      res.status(201).json({
        success: true,
        message: 'Student created successfully',
        data: student
      });
    } catch (error) {
      console.error('Create student error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async updateStudent(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const student = await Student.findByPk(id);
      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }

      await student.update(updateData);

      res.json({
        success: true,
        message: 'Student updated successfully',
        data: student
      });
    } catch (error) {
      console.error('Update student error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async deleteStudent(req, res) {
    try {
      const { id } = req.params;

      const student = await Student.findByPk(id);
      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }

      await student.destroy();

      res.json({
        success: true,
        message: 'Student deleted successfully'
      });
    } catch (error) {
      console.error('Delete student error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
};

module.exports = studentController;
