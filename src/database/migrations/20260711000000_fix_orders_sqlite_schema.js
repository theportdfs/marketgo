exports.up = async function up(knex) {
  await knex.raw('PRAGMA foreign_keys = OFF');

  // Rebuild orders
  const hasOrdersTable = await knex.schema.hasTable('orders');
  if (hasOrdersTable) {
    await knex.raw('DROP INDEX IF EXISTS orders_order_number_unique');
    await knex.schema.renameTable('orders', 'orders_broken');
    
    await knex.schema.createTable('orders', (table) => {
      table.increments('id').primary();
      table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('RESTRICT').onUpdate('CASCADE');
      table.integer('store_id').unsigned().references('id').inTable('stores').onDelete('SET NULL').onUpdate('CASCADE');
      table.integer('coupon_id').unsigned().references('id').inTable('coupons').onDelete('SET NULL').onUpdate('CASCADE');
      table.integer('cart_id').unsigned().references('id').inTable('carts').onDelete('SET NULL').onUpdate('CASCADE');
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

    await knex.raw(`
      INSERT INTO orders (id, user_id, store_id, coupon_id, cart_id, order_number, status, fulfillment_type, subtotal, delivery_fee, total, notes, created_at, updated_at)
      SELECT id, user_id, store_id, coupon_id, cart_id, order_number, status, fulfillment_type, subtotal, delivery_fee, total, notes, created_at, updated_at
      FROM orders_broken
    `);

    await knex.schema.dropTable('orders_broken');
  }

  // Rebuild order_items to fix any reference to orders_broken
  const hasOrderItemsTable = await knex.schema.hasTable('order_items');
  if (hasOrderItemsTable) {
    await knex.schema.renameTable('order_items', 'order_items_broken');

    await knex.schema.createTable('order_items', (table) => {
      table.increments('id').primary();
      table.integer('order_id').unsigned().notNullable().references('id').inTable('orders').onDelete('CASCADE').onUpdate('CASCADE');
      table.integer('product_id').unsigned().notNullable().references('id').inTable('products').onDelete('RESTRICT').onUpdate('CASCADE');
      table.integer('quantity').notNullable().defaultTo(1);
      table.decimal('unit_price', 12, 2).notNullable();
      table.decimal('line_total', 12, 2).notNullable();
      table.timestamps(true, true);
    });

    await knex.raw(`
      INSERT INTO order_items (id, order_id, product_id, quantity, unit_price, line_total, created_at, updated_at)
      SELECT id, order_id, product_id, quantity, unit_price, line_total, created_at, updated_at
      FROM order_items_broken
    `);

    await knex.schema.dropTable('order_items_broken');
  }

  await knex.raw('PRAGMA foreign_keys = ON');
};

exports.down = async function down(knex) {
  // Reverting this is not necessary since it just fixes broken constraints
};
