const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Attendance = sequelize.define('Attendance', {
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
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('Present', 'Absent', 'Late', 'Half Day'),
    allowNull: false,
    defaultValue: 'Present'
  },
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  markedBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'marked_by',
    references: {
      model: 'users',
      key: 'id'
    }
  },
  markedAt: {
    type: DataTypes.DATE,
    field: 'marked_at',
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'attendance',
  indexes: [
    {
      unique: true,
      fields: ['student_id', 'date']
    }
  ]
});

module.exports = Attendance;
