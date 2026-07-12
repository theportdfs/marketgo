exports.up = function(knex) {
  return knex.schema.alterTable('products', function(table) {
    table.integer('store_id').unsigned().nullable().references('id').inTable('stores').onDelete('CASCADE');
    table.string('unit_type', 50).notNullable().defaultTo('unit');
  });
};

exports.down = function(knex) {
  return knex.schema.alterTable('products', function(table) {
    table.dropColumn('store_id');
    table.dropColumn('unit_type');
  });
};
