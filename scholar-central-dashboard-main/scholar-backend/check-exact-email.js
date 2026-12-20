const { sequelize } = require('./src/config/database');

async function checkExactEmail() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
    
    // Check all users
    const [users] = await sequelize.query('SELECT id, name, email, role FROM users');
    
    console.log('\n📋 All users in database:');
    users.forEach(user => {
      console.log(`ID: ${user.id}, Name: ${user.name}, Email: "${user.email}", Role: ${user.role}`);
    });
    
    // Check if admin@example.com exists exactly
    const [adminUser] = await sequelize.query(
      'SELECT id, name, email, role FROM users WHERE email = ?',
      { replacements: ['admin@example.com'] }
    );
    
    console.log('\n🔍 Exact match for admin@example.com:');
    if (adminUser.length > 0) {
      console.log('Found:', adminUser[0]);
    } else {
      console.log('Not found');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkExactEmail();
