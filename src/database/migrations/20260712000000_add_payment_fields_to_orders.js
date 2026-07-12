exports.up = function(knex) {
  return knex.schema.alterTable('orders', function(table) {
    table.string('payment_method', 50).notNullable().defaultTo('cash');
    table.string('payment_status', 50).notNullable().defaultTo('pending');
  });
};

exports.down = function(knex) {
  return knex.schema.alterTable('orders', function(table) {
    table.dropColumn('payment_method');
    table.dropColumn('payment_status');
  });
};
