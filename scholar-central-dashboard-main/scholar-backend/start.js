const { sequelize } = require('./src/config/database');
const { User } = require('./src/models');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function initializeDatabase() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('‚úÖ Database connection established successfully.');

    // Sync all models
    await sequelize.sync({ force: false });
    console.log('‚úÖ Database models synchronized.');

    // Check if admin user exists
    const adminExists = await User.findOne({ 
      where: { email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com' } 
    });

    if (!adminExists) {
      // Create default admin user
      const hashedPassword = await bcrypt.hash(
        process.env.DEFAULT_ADMIN_PASSWORD || 'admin123', 
        12
      );
      
      await User.create({
        name: process.env.DEFAULT_ADMIN_NAME || 'System Administrator',
        email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com',
        password: hashedPassword,
        role: 'Admin',
        isActive: true
      });
      
      console.log('‚úÖ Default admin user created successfully.');
      console.log(`   Email: ${process.env.DEFAULT_ADMIN_EMAIL || 'admin@example.com'}`);
      console.log(`   Password: ${process.env.DEFAULT_ADMIN_PASSWORD || 'admin123'}`);
    } else {
      console.log('‚úÖ Admin user already exists.');
    }

    console.log('\nÌæâ Database initialization completed successfully!');
    
  } catch (error) {
    console.error('‚ùå Database initialization failed:', error);
    process.exit(1);
  }
}

// Run initialization
initializeDatabase();
