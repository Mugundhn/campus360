const { sequelize } = require('./src/config/database');
const User = require('./src/models/User');
const bcrypt = require('bcryptjs');

async function testPassword() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
    
    // Find admin user
    const adminUser = await User.findOne({ where: { email: 'admin@example.com' } });
    
    if (!adminUser) {
      console.log('❌ Admin user not found.');
      return;
    }
    
    console.log('📋 Admin user found:');
    console.log(`ID: ${adminUser.id}`);
    console.log(`Email: ${adminUser.email}`);
    console.log(`Password hash: ${adminUser.password}`);
    
    // Test password comparison
    const testPassword = 'admin123';
    const isValid = await adminUser.comparePassword(testPassword);
    
    console.log(`\n🔐 Password test: ${testPassword}`);
    console.log(`Is valid: ${isValid}`);
    
    // Test direct bcrypt comparison
    const directComparison = await bcrypt.compare(testPassword, adminUser.password);
    console.log(`Direct bcrypt comparison: ${directComparison}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

testPassword();
