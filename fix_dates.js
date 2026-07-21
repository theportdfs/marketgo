const { sequelize } = require('./src/config/database');

async function fixDates() {
  try {
    await sequelize.query(`
      UPDATE products 
      SET 
        created_at = datetime(created_at/1000, 'unixepoch'),
        updated_at = datetime(updated_at/1000, 'unixepoch')
      WHERE created_at GLOB '*[0-9]*' AND created_at NOT LIKE '%-%';
    `);
    console.log('Dates fixed successfully');
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
}

fixDates();
