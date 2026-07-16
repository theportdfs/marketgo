exports.up = async function(knex) {
  // Add category to products table
  await knex.schema.alterTable('products', table => {
    table.string('category').nullable().defaultTo('General');
  });

  // Add has_delivery to stores table
  await knex.schema.alterTable('stores', table => {
    table.boolean('has_delivery').notNullable().defaultTo(false);
  });
};

exports.down = async function(knex) {
  await knex.schema.alterTable('products', table => {
    table.dropColumn('category');
  });

  await knex.schema.alterTable('stores', table => {
    table.dropColumn('has_delivery');
  });
};
