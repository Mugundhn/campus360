const User = require('./User');
const Student = require('./Student');
const Teacher = require('./Teacher');
const Class = require('./Class');
const Attendance = require('./Attendance');
const Grade = require('./Grade');
const Notice = require('./Notice');

// Define associations
const setupAssociations = () => {
  // User associations
  User.hasOne(Student, { foreignKey: 'userId', as: 'studentProfile' });
  User.hasOne(Teacher, { foreignKey: 'userId', as: 'teacherProfile' });
  User.hasMany(Notice, { foreignKey: 'createdBy', as: 'notices' });
  
  // Student associations
  Student.belongsTo(User, { foreignKey: 'userId', as: 'user' });
  Student.belongsTo(Class, { foreignKey: 'classId', as: 'classInfo' });
  Student.hasMany(Attendance, { foreignKey: 'studentId', as: 'attendance' });
  Student.hasMany(Grade, { foreignKey: 'studentId', as: 'grades' });
  
  // Teacher associations
  Teacher.belongsTo(User, { foreignKey: 'userId', as: 'user' });
  Teacher.hasMany(Class, { foreignKey: 'teacherId', as: 'classes' });
  Teacher.hasMany(Grade, { foreignKey: 'teacherId', as: 'grades' });
  Teacher.hasMany(Attendance, { foreignKey: 'markedBy', as: 'markedAttendance' });
  
  // Class associations
  Class.belongsTo(Teacher, { foreignKey: 'teacherId', as: 'teacher' });
  Class.hasMany(Student, { foreignKey: 'classId', as: 'students' });
  
  // Attendance associations
  Attendance.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });
  Attendance.belongsTo(User, { foreignKey: 'markedBy', as: 'markedByUser' });
  
  // Grade associations
  Grade.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });
  Grade.belongsTo(Teacher, { foreignKey: 'teacherId', as: 'teacher' });
  
  // Notice associations
  Notice.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
};

module.exports = {
  User,
  Student,
  Teacher,
  Class,
  Attendance,
  Grade,
  Notice,
  setupAssociations
};
