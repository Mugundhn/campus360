/* eslint-disable no-console */
require('dotenv').config();
const { sequelize } = require('../src/config/database');
const models = require('../src/models');

(async () => {
  try {
    console.log('Connecting to DB...');
    console.log(' Dialect:', (process.env.DB_DIALECT || 'sqlite').toLowerCase());
    if ((process.env.DB_DIALECT || '').toLowerCase() === 'mysql') {
      console.log(' Host:', process.env.DB_HOST, 'Port:', process.env.DB_PORT);
      console.log(' Database:', process.env.DB_NAME, 'User:', process.env.DB_USER);
    } else {
      console.log(' SQLite file storage in use');
    }
    await sequelize.authenticate();
    console.log('✅ Connected. Setting up associations...');
    if (typeof models.setupAssociations === 'function') {
      models.setupAssociations();
    }

    console.log('Syncing models to DB (alter=true)...');
    await sequelize.sync({ alter: true });
    console.log('✅ DB schema is in sync.');

    // List tables after sync
    const qi = sequelize.getQueryInterface();
    const tables = await qi.showAllTables();
    console.log('Tables present:', tables);
  } catch (err) {
    console.error('❌ DB sync failed:', err);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
    console.log('Closed DB connection.');
  }
})();
