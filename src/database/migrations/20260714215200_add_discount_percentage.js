exports.up = async function(knex) {
  await knex.schema.alterTable('store_bundles', table => {
    table.integer('discount_percentage').notNullable().defaultTo(0);
  });
};

exports.down = async function(knex) {
  await knex.schema.alterTable('store_bundles', table => {
    table.dropColumn('discount_percentage');
  });
};
