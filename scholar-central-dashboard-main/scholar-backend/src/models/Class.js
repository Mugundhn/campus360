const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Class = sequelize.define('Class', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  teacherId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'teachers',
      key: 'id'
    }
  },
  name: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  grade: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 12
    }
  },
  section: {
    type: DataTypes.STRING(5),
    allowNull: false
  },
  capacity: {
    type: DataTypes.INTEGER,
    defaultValue: 40,
    validate: {
      min: 1,
      max: 100
    }
  },
  academicYear: {
    type: DataTypes.STRING(9),
    allowNull: false,
    defaultValue: '2024-2025'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'classes'
});

module.exports = Class;
