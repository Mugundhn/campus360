const app = require('./src/app');
const { sequelize } = require('./src/config/database');
require('dotenv').config();

const PORT = process.env.PORT || 5001;

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    // Start the server
    app.listen(PORT, () => {
      console.log('\n��� Scholar Central Backend Server Started Successfully!');
      console.log(`��� Server running on: http://localhost:${PORT}`);
      console.log(`��� Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`��� Database: SQLite (${process.env.DB_NAME || 'scholar_central.db'})`);
      
      console.log('\n��� Available API Endpoints:');
      console.log('   ��� Authentication:');
      console.log('     POST /api/auth/register - User registration');
      console.log('     POST /api/auth/login - User login');
      console.log('     GET  /api/auth/profile - Get user profile');
      
      console.log('   ��� User Management:');
      console.log('     GET    /api/users - List all users (Admin only)');
      console.log('     GET    /api/users/:id - Get user details');
      console.log('     PUT    /api/users/:id - Update user');
      console.log('     DELETE /api/users/:id - Delete user (Admin only)');
      
      console.log('   ��� Student Management:');
      console.log('     GET    /api/students - List all students');
      console.log('     POST   /api/students - Create student (Admin only)');
      console.log('     GET    /api/students/:id - Get student details');
      console.log('     PUT    /api/students/:id - Update student');
      console.log('     DELETE /api/students/:id - Delete student (Admin only)');
      
      console.log('   ���‍��� Teacher Management:');
      console.log('     GET    /api/teachers - List all teachers');
      console.log('     POST   /api/teachers - Create teacher (Admin only)');
      console.log('     PUT    /api/teachers/:id - Update teacher');
      console.log('     DELETE /api/teachers/:id - Delete teacher (Admin only)');
      
      console.log('   ��� Class Management:');
      console.log('     GET    /api/classes - List all classes');
      console.log('     POST   /api/classes - Create class (Admin only)');
      console.log('     PUT    /api/classes/:id - Update class');
      console.log('     DELETE /api/classes/:id - Delete class (Admin only)');
      
      console.log('   ��� Attendance Management:');
      console.log('     POST   /api/attendance - Mark attendance (Teacher)');
      console.log('     GET    /api/attendance/student/:id - Get student attendance');
      console.log('     GET    /api/attendance/class/:id - Get class attendance');
      
      console.log('   ��� Grade Management:');
      console.log('     POST   /api/grades - Assign grade (Teacher)');
      console.log('     GET    /api/grades/student/:id - Get student grades');
      console.log('     PUT    /api/grades/:id - Update grade (Teacher)');
      
      console.log('   ��� Notice Management:');
      console.log('     POST   /api/notices - Post notice (Admin/Teacher)');
      console.log('     GET    /api/notices - Get all notices');
      
      console.log('\n��� Default Admin Account:');
      console.log(`   Email: ${process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com'}`);
      console.log(`   Password: ${process.env.DEFAULT_ADMIN_PASSWORD || 'admin123'}`);
      
      console.log('\n✨ Server is ready to handle requests!');
      console.log('   Press Ctrl+C to stop the server\n');
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n��� Shutting down server gracefully...');
  try {
    await sequelize.close();
    console.log('✅ Database connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

// Start the server
startServer();
