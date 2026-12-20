const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Grade = sequelize.define('Grade', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  studentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'student_id',
    references: {
      model: 'students',
      key: 'id'
    }
  },
  teacherId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'teacher_id',
    references: {
      model: 'teachers',
      key: 'id'
    }
  },
  subject: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  marks: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    validate: {
      min: 0,
      max: 100
    }
  },
  maxMarks: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    field: 'max_marks',
    defaultValue: 100,
    validate: {
      min: 1
    }
  },
  examType: {
    type: DataTypes.ENUM('Mid Term', 'Final Term', 'Unit Test', 'Assignment', 'Project'),
    allowNull: false,
    field: 'exam_type'
  },
  examDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'exam_date'
  },
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  academicYear: {
    type: DataTypes.STRING(9),
    allowNull: false,
    field: 'academic_year',
    defaultValue: '2024-2025'
  },
  semester: {
    type: DataTypes.ENUM('First', 'Second', 'Third', 'Fourth'),
    allowNull: true
  }
}, {
  tableName: 'grades',
  indexes: [
    {
      unique: true,
      fields: ['student_id', 'subject', 'exam_type', 'exam_date']
    }
  ]
});

module.exports = Grade;
