exports.up = async function up(knex) {
  await knex.raw('PRAGMA foreign_keys = OFF');

  // Fix Orders
  const hasOrdersTable = await knex.schema.hasTable('orders');
  if (hasOrdersTable) {
    await knex.schema.createTable('orders_new', (table) => {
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
      INSERT INTO orders_new (id, user_id, store_id, coupon_id, cart_id, order_number, status, fulfillment_type, subtotal, delivery_fee, total, notes, created_at, updated_at)
      SELECT id, user_id, store_id, coupon_id, cart_id, order_number, status, fulfillment_type, subtotal, delivery_fee, total, notes, created_at, updated_at
      FROM orders
    `);

    await knex.schema.dropTable('orders');
    await knex.schema.renameTable('orders_new', 'orders');
  }

  // Fix Carts
  const hasCartsTable = await knex.schema.hasTable('carts');
  if (hasCartsTable) {
    await knex.schema.createTable('carts_new', (table) => {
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

    await knex.raw(`
      INSERT INTO carts_new (id, user_id, store_id, coupon_id, status, subtotal, discount_total, total, notes, expires_at, converted_order_id, created_at, updated_at)
      SELECT id, user_id, store_id, coupon_id, status, subtotal, discount_total, total, notes, expires_at, converted_order_id, created_at, updated_at
      FROM carts
    `);

    await knex.schema.dropTable('carts');
    await knex.schema.renameTable('carts_new', 'carts');
  }

  // Fix Order Items
  const hasOrderItemsTable = await knex.schema.hasTable('order_items');
  if (hasOrderItemsTable) {
    await knex.schema.createTable('order_items_new', (table) => {
      table.increments('id').primary();
      table.integer('order_id').unsigned().notNullable().references('id').inTable('orders').onDelete('CASCADE').onUpdate('CASCADE');
      table.integer('product_id').unsigned().notNullable().references('id').inTable('products').onDelete('RESTRICT').onUpdate('CASCADE');
      table.integer('quantity').notNullable().defaultTo(1);
      table.decimal('unit_price', 12, 2).notNullable();
      table.decimal('line_total', 12, 2).notNullable();
      table.timestamps(true, true);
    });

    await knex.raw(`
      INSERT INTO order_items_new (id, order_id, product_id, quantity, unit_price, line_total, created_at, updated_at)
      SELECT id, order_id, product_id, quantity, unit_price, line_total, created_at, updated_at
      FROM order_items
    `);

    await knex.schema.dropTable('order_items');
    await knex.schema.renameTable('order_items_new', 'order_items');
  }

  // Fix Cart Items
  const hasCartItemsTable = await knex.schema.hasTable('cart_items');
  if (hasCartItemsTable) {
    await knex.schema.createTable('cart_items_new', (table) => {
      table.increments('id').primary();
      table.integer('cart_id').unsigned().notNullable().references('id').inTable('carts').onDelete('CASCADE').onUpdate('CASCADE');
      table.integer('product_id').unsigned().notNullable().references('id').inTable('products').onDelete('RESTRICT').onUpdate('CASCADE');
      table.string('product_name', 200);
      table.string('product_image_url', 500);
      table.integer('quantity').notNullable().defaultTo(1);
      table.decimal('unit_price', 12, 2).notNullable();
      table.decimal('line_total', 12, 2).notNullable();
      table.timestamps(true, true);
    });

    await knex.raw(`
      INSERT INTO cart_items_new (id, cart_id, product_id, product_name, product_image_url, quantity, unit_price, line_total, created_at, updated_at)
      SELECT id, cart_id, product_id, product_name, product_image_url, quantity, unit_price, line_total, created_at, updated_at
      FROM cart_items
    `);

    await knex.schema.dropTable('cart_items');
    await knex.schema.renameTable('cart_items_new', 'cart_items');
  }

  await knex.raw('PRAGMA foreign_keys = ON');
};

exports.down = async function down(knex) {
};
