const { sequelize } = require('./src/config/database');
const bcrypt = require('bcryptjs');

async function fixAdminPassword() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
    
    // Hash password manually
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update password directly in database to avoid double hashing
    const [updatedRows] = await sequelize.query(
      'UPDATE users SET password = ?, updated_at = ? WHERE email = ?',
      {
        replacements: [hashedPassword, new Date(), 'admin@example.com']
      }
    );
    
    if (updatedRows > 0) {
      console.log('✅ Admin password fixed successfully!');
      console.log(`Email: admin@example.com`);
      console.log(`Password: ${newPassword}`);
      console.log(`Hash: ${hashedPassword}`);
    } else {
      console.log('❌ No rows updated.');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

fixAdminPassword();
