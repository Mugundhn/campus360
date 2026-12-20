const { sequelize } = require('./src/config/database');
const User = require('./src/models/User');

async function checkUsers() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
    
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'isActive']
    });
    
    console.log('\n📋 Users in database:');
    users.forEach(user => {
      console.log(`ID: ${user.id}, Name: ${user.name}, Email: ${user.email}, Role: ${user.role}, Active: ${user.isActive}`);
    });
    
    if (users.length === 0) {
      console.log('❌ No users found in database.');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkUsers();
