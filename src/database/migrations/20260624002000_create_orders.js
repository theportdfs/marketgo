exports.up = async function up(knex) {
  await knex.schema.createTable('orders', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('RESTRICT').onUpdate('CASCADE');
    table.string('order_number', 50).notNullable().unique();
    table.enu('status', [
      'pending',
      'confirmed',
      'preparing',
      'ready_for_pickup',
      'out_for_delivery',
      'delivered',
      'cancelled'
    ]).notNullable().defaultTo('pending');
    table.enu('fulfillment_type', ['delivery', 'pickup']).notNullable();
    table.decimal('subtotal', 12, 2).notNullable().defaultTo(0);
    table.decimal('delivery_fee', 12, 2).notNullable().defaultTo(0);
    table.decimal('total', 12, 2).notNullable().defaultTo(0);
    table.text('notes');
    table.timestamps(true, true);
  });
};

exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('orders');
};
