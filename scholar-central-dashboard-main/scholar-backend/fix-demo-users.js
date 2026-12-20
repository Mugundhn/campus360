const { sequelize } = require('./src/config/database');
const bcrypt = require('bcryptjs');

async function fixDemoUsers() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
    
    const demoUsers = [
      {
        email: 'teacher@example.com',
        password: 'teacher123'
      },
      {
        email: 'student@example.com',
        password: 'student123'
      },
      {
        email: 'parent@example.com',
        password: 'parent123'
      }
    ];
    
    console.log('🔧 Fixing demo user passwords...\n');
    
    for (const userData of demoUsers) {
      // Hash password manually
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      
      // Update password directly in database
      await sequelize.query(
        'UPDATE users SET password = ? WHERE email = ?',
        { replacements: [hashedPassword, userData.email] }
      );
      
      console.log(`✅ Password fixed for ${userData.email}`);
    }
    
    console.log('\n🧪 Testing all logins...\n');
    
    // Test all logins
    for (const userData of demoUsers) {
      try {
        const response = await fetch(`http://localhost:5000/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: userData.email,
            password: userData.password
          })
        });
        
        const result = await response.json();
        if (result.success) {
          console.log(`✅ ${userData.email}: Login successful`);
        } else {
          console.log(`❌ ${userData.email}: ${result.message}`);
        }
      } catch (error) {
        console.log(`❌ ${userData.email}: Error - ${error.message}`);
      }
    }
    
    console.log('\n🔑 All Demo Login Credentials:');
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

fixDemoUsers();
