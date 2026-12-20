const { Teacher, User } = require('../models');

const teacherController = {
  async getAllTeachers(req, res) {
    try {
      const teachers = await Teacher.findAll({
        include: [
          { model: User, as: 'user', attributes: ['id', 'name', 'email', 'role'] }
        ],
        order: [['createdAt', 'DESC']]
      });

      res.json({
        success: true,
        data: teachers
      });
    } catch (error) {
      console.error('Get teachers error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async getTeacherById(req, res) {
    try {
      const { id } = req.params;
      const teacher = await Teacher.findByPk(id, {
        include: [
          { model: User, as: 'user', attributes: ['id', 'name', 'email', 'role'] }
        ]
      });

      if (!teacher) {
        return res.status(404).json({
          success: false,
          message: 'Teacher not found'
        });
      }

      res.json({
        success: true,
        data: teacher
      });
    } catch (error) {
      console.error('Get teacher error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async createTeacher(req, res) {
    try {
      const teacherData = req.body;
      const teacher = await Teacher.create(teacherData);

      res.status(201).json({
        success: true,
        message: 'Teacher created successfully',
        data: teacher
      });
    } catch (error) {
      console.error('Create teacher error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async updateTeacher(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const teacher = await Teacher.findByPk(id);
      if (!teacher) {
        return res.status(404).json({
          success: false,
          message: 'Teacher not found'
        });
      }

      await teacher.update(updateData);

      res.json({
        success: true,
        message: 'Teacher updated successfully',
        data: teacher
      });
    } catch (error) {
      console.error('Update teacher error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async deleteTeacher(req, res) {
    try {
      const { id } = req.params;

      const teacher = await Teacher.findByPk(id);
      if (!teacher) {
        return res.status(404).json({
          success: false,
          message: 'Teacher not found'
        });
      }

      await teacher.destroy();

      res.json({
        success: true,
        message: 'Teacher deleted successfully'
      });
    } catch (error) {
      console.error('Delete teacher error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
};

module.exports = teacherController;
