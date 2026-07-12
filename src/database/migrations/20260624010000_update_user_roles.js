exports.up = async function up(knex) {
  await knex.schema.alterTable('users', (table) => {
    table
      .enu('role', ['customer', 'merchant', 'admin', 'courier'])
      .notNullable()
      .defaultTo('customer')
      .alter();
  });
};

exports.down = async function down(knex) {
  await knex.schema.alterTable('users', (table) => {
    table
      .enu('role', ['customer', 'admin', 'courier'])
      .notNullable()
      .defaultTo('customer')
      .alter();
  });
};