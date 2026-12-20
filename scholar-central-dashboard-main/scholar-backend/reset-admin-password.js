const { sequelize } = require('./src/config/database');
const User = require('./src/models/User');
const bcrypt = require('bcryptjs');

async function resetAdminPassword() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
    
    // Find admin user
    const adminUser = await User.findOne({ where: { email: 'admin@example.com' } });
    
    if (!adminUser) {
      console.log('❌ Admin user not found.');
      return;
    }
    
    // Hash new password
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update password
    await adminUser.update({ password: hashedPassword });
    
    console.log('✅ Admin password reset successfully!');
    console.log(`Email: ${adminUser.email}`);
    console.log(`Password: ${newPassword}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

resetAdminPassword();
