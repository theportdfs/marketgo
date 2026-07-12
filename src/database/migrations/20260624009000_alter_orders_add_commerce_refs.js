exports.up = async function up(knex) {
  await knex.schema.alterTable('orders', (table) => {
    table.integer('store_id').unsigned().references('id').inTable('stores').onDelete('SET NULL').onUpdate('CASCADE');
    table.integer('coupon_id').unsigned().references('id').inTable('coupons').onDelete('SET NULL').onUpdate('CASCADE');
    table.integer('cart_id').unsigned().references('id').inTable('carts').onDelete('SET NULL').onUpdate('CASCADE');
  });
};

exports.down = async function down(knex) {
  await knex.schema.alterTable('orders', (table) => {
    table.dropColumn('store_id');
    table.dropColumn('coupon_id');
    table.dropColumn('cart_id');
  });
};