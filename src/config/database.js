const knex = require('knex');
const { Sequelize } = require('sequelize');
const environments = require('./environments');

const knexConfig = {
  client: environments.db.client,
  connection:
    environments.db.client === 'sqlite3'
      ? {
          filename: environments.db.file
        }
      : {
          host: environments.db.host,
          port: environments.db.port,
          database: environments.db.database,
          user: environments.db.user,
          password: environments.db.password
        },
  useNullAsDefault: environments.db.client === 'sqlite3',
  migrations: {
    directory: './src/database/migrations'
  },
  seeds: {
    directory: './src/database/seeds'
  }
};

const knexInstance = knex(knexConfig);

const sequelize = new Sequelize(environments.db.database, environments.db.user, environments.db.password, {
  host: environments.db.host,
  port: environments.db.port,
  dialect: environments.db.client === 'sqlite3' ? 'sqlite' : environments.db.client,
  storage: environments.db.client === 'sqlite3' ? environments.db.file : undefined,
  logging: false
});

module.exports = {
  knexConfig,
  knexInstance,
  sequelize
};
