exports.up = async function up(knex) {
  const hasUsersTable = await knex.schema.hasTable('users');
  if (!hasUsersTable) {
    return;
  }

  await knex.schema.renameTable('users', 'users_old');
  await knex.raw('DROP INDEX IF EXISTS users_email_unique');

  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('name', 150).notNullable();
    table.string('email', 190).notNullable().unique();
    table.string('phone', 50);
    table.string('password_hash', 255).notNullable();
    table.enu('role', ['customer', 'merchant', 'admin', 'courier']).notNullable().defaultTo('customer');
    table.boolean('is_active').notNullable().defaultTo(true);
    table.timestamps(true, true);
  });

  await knex.raw(`
    INSERT INTO users (id, name, email, phone, password_hash, role, is_active, created_at, updated_at)
    SELECT id, name, email, phone, password_hash, role, is_active, created_at, updated_at
    FROM users_old
  `);

  await knex.schema.dropTable('users_old');
};

exports.down = async function down(knex) {
  const hasUsersTable = await knex.schema.hasTable('users');
  if (!hasUsersTable) {
    return;
  }

  await knex.schema.renameTable('users', 'users_new');
  await knex.raw('DROP INDEX IF EXISTS users_email_unique');

  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('name', 150).notNullable();
    table.string('email', 190).notNullable().unique();
    table.string('phone', 50);
    table.string('password_hash', 255).notNullable();
    table.enu('role', ['customer', 'admin', 'courier']).notNullable().defaultTo('customer');
    table.boolean('is_active').notNullable().defaultTo(true);
    table.timestamps(true, true);
  });

  await knex.raw(`
    INSERT INTO users (id, name, email, phone, password_hash, role, is_active, created_at, updated_at)
    SELECT id, name, email, phone, password_hash, role, is_active, created_at, updated_at
    FROM users_new
    WHERE role IN ('customer', 'admin', 'courier')
  `);

  await knex.schema.dropTable('users_new');
};