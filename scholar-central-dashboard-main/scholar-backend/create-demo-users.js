const { sequelize } = require('./src/config/database');
const User = require('./src/models/User');
const bcrypt = require('bcryptjs');

async function createDemoUsers() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
    
    const demoUsers = [
      {
        name: 'John Smith',
        email: 'teacher@example.com',
        password: 'teacher123',
        role: 'Teacher'
      },
      {
        name: 'Alice Johnson',
        email: 'student@example.com',
        password: 'student123',
        role: 'Student'
      },
      {
        name: 'Robert Wilson',
        email: 'parent@example.com',
        password: 'parent123',
        role: 'Parent'
      }
    ];
    
    console.log('🚀 Creating demo users...\n');
    
    for (const userData of demoUsers) {
      // Check if user already exists
      const existingUser = await User.findOne({ where: { email: userData.email } });
      
      if (existingUser) {
        console.log(`⚠️  User ${userData.email} already exists, updating password...`);
        // Update password directly to avoid double hashing
        const hashedPassword = await bcrypt.hash(userData.password, 12);
        await sequelize.query(
          'UPDATE users SET password = ? WHERE email = ?',
          { replacements: [hashedPassword, userData.email] }
        );
        console.log(`✅ Password updated for ${userData.email}`);
      } else {
        console.log(`📝 Creating user: ${userData.name} (${userData.email})`);
        // Create user with hashed password
        const hashedPassword = await bcrypt.hash(userData.password, 12);
        await User.create({
          name: userData.name,
          email: userData.email,
          password: hashedPassword,
          role: userData.role,
          isActive: true
        });
        console.log(`✅ User ${userData.email} created successfully`);
      }
    }
    
    console.log('\n📋 All demo users:');
    const allUsers = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'isActive']
    });
    
    allUsers.forEach(user => {
      console.log(`ID: ${user.id}, Name: ${user.name}, Email: ${user.email}, Role: ${user.role}, Active: ${user.isActive}`);
    });
    
    console.log('\n🔑 Demo Login Credentials:');
    console.log('Admin: admin@example.com / admin123');
    console.log('Teacher: teacher@example.com / teacher123');
    console.log('Student: student@example.com / student123');
    console.log('Parent: parent@example.com / parent123');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

createDemoUsers();
