const { Class, Teacher, Student } = require('../models');

const classController = {
  async getAllClasses(req, res) {
    try {
      const classes = await Class.findAll({
        include: [
          { model: Teacher, as: 'teacher', attributes: ['id', 'name', 'subject'] },
          { model: Student, as: 'students', attributes: ['id', 'name', 'rollNumber'] }
        ],
        order: [['grade', 'ASC'], ['section', 'ASC']]
      });

      res.json({
        success: true,
        data: classes
      });
    } catch (error) {
      console.error('Get classes error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async getClassById(req, res) {
    try {
      const { id } = req.params;
      const classData = await Class.findByPk(id, {
        include: [
          { model: Teacher, as: 'teacher', attributes: ['id', 'name', 'subject'] },
          { model: Student, as: 'students', attributes: ['id', 'name', 'rollNumber'] }
        ]
      });

      if (!classData) {
        return res.status(404).json({
          success: false,
          message: 'Class not found'
        });
      }

      res.json({
        success: true,
        data: classData
      });
    } catch (error) {
      console.error('Get class error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async createClass(req, res) {
    try {
      const classData = req.body;
      const newClass = await Class.create(classData);

      res.status(201).json({
        success: true,
        message: 'Class created successfully',
        data: newClass
      });
    } catch (error) {
      console.error('Create class error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async updateClass(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const classData = await Class.findByPk(id);
      if (!classData) {
        return res.status(404).json({
          success: false,
          message: 'Class not found'
        });
      }

      await classData.update(updateData);

      res.json({
        success: true,
        message: 'Class updated successfully',
        data: classData
      });
    } catch (error) {
      console.error('Update class error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  },

  async deleteClass(req, res) {
    try {
      const { id } = req.params;

      const classData = await Class.findByPk(id);
      if (!classData) {
        return res.status(404).json({
          success: false,
          message: 'Class not found'
        });
      }

      await classData.destroy();

      res.json({
        success: true,
        message: 'Class deleted successfully'
      });
    } catch (error) {
      console.error('Delete class error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
};

module.exports = classController;
