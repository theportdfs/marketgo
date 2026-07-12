exports.up = async function up(knex) {
  await knex.schema.createTable('carts', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('RESTRICT').onUpdate('CASCADE');
    table.integer('store_id').unsigned().references('id').inTable('stores').onDelete('SET NULL').onUpdate('CASCADE');
    table.integer('coupon_id').unsigned().references('id').inTable('coupons').onDelete('SET NULL').onUpdate('CASCADE');
    table.enu('status', ['active', 'converted', 'abandoned']).notNullable().defaultTo('active');
    table.decimal('subtotal', 12, 2).notNullable().defaultTo(0);
    table.decimal('discount_total', 12, 2).notNullable().defaultTo(0);
    table.decimal('total', 12, 2).notNullable().defaultTo(0);
    table.text('notes');
    table.timestamp('expires_at');
    table.integer('converted_order_id').unsigned().references('id').inTable('orders').onDelete('SET NULL').onUpdate('CASCADE');
    table.timestamps(true, true);
  });
};

exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('carts');
};