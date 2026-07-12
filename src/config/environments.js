const dotenv = require('dotenv');

dotenv.config();

const environments = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  corsOrigin: process.env.CORS_ORIGIN || '*',
  db: {
    client: process.env.DB_CLIENT || 'sqlite3',
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME || 'barrio_shop',
    user: process.env.DB_USER || '',
    password: process.env.DB_PASSWORD || '',
    file: process.env.DB_FILE || './src/database/database.sqlite'
  }
};

module.exports = environments;
