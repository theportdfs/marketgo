const { sequelize } = require('./src/config/database');
sequelize.query("PRAGMA index_list(store_bundles);").then(([results]) => console.log('indexes:', results)).catch(console.error).finally(() => process.exit(0));
