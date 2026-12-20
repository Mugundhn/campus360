const { sequelize } = require('./src/config/database');
const User = require('./src/models/User');
const bcrypt = require('bcryptjs');

async function fixPasswordFinal() {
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
    console.log(`Current password hash: ${adminUser.password}`);
    
    // Hash new password
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update password directly in the database
    await sequelize.query(
      'UPDATE users SET password = ? WHERE id = ?',
      { replacements: [hashedPassword, adminUser.id] }
    );
    
    console.log('\n✅ Password updated successfully!');
    console.log(`New hash: ${hashedPassword}`);
    
    // Verify the update
    const updatedUser = await User.findOne({ where: { email: 'admin@example.com' } });
    console.log(`\n🔍 Verification - New hash: ${updatedUser.password}`);
    
    // Test password comparison
    const isValid = await updatedUser.comparePassword(newPassword);
    console.log(`Password test result: ${isValid}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

fixPasswordFinal();
