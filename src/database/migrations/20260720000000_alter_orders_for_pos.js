exports.up = async function up(knex) {
  await knex.raw('PRAGMA foreign_keys = OFF');

  const hasOrdersTable = await knex.schema.hasTable('orders');
  if (hasOrdersTable) {
    await knex.raw('DROP INDEX IF EXISTS orders_order_number_unique');
    await knex.schema.renameTable('orders', 'orders_broken2');
    
    await knex.schema.createTable('orders', (table) => {
      table.increments('id').primary();
      // Make user_id nullable for POS
      table.integer('user_id').unsigned().nullable().references('id').inTable('users').onDelete('RESTRICT').onUpdate('CASCADE');
      table.integer('store_id').unsigned().references('id').inTable('stores').onDelete('SET NULL').onUpdate('CASCADE');
      table.integer('coupon_id').unsigned().references('id').inTable('coupons').onDelete('SET NULL').onUpdate('CASCADE');
      table.integer('cart_id').unsigned().references('id').inTable('carts').onDelete('SET NULL').onUpdate('CASCADE');
      table.string('order_number', 50).notNullable().unique();
      // Add type
      table.enu('type', ['online', 'pos']).notNullable().defaultTo('online');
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
      
      // Payment fields from the other migration
      table.string('payment_method').notNullable().defaultTo('cash');
      table.string('payment_status').notNullable().defaultTo('pending');

      table.timestamps(true, true);
    });

    await knex.raw(`
      INSERT INTO orders (id, user_id, store_id, coupon_id, cart_id, order_number, status, fulfillment_type, subtotal, delivery_fee, total, notes, payment_method, payment_status, created_at, updated_at)
      SELECT id, user_id, store_id, coupon_id, cart_id, order_number, status, fulfillment_type, subtotal, delivery_fee, total, notes, payment_method, payment_status, created_at, updated_at
      FROM orders_broken2
    `);

    await knex.schema.dropTable('orders_broken2');
  }

  // Rebuild order_items and order_messages constraints
  const hasOrderItemsTable = await knex.schema.hasTable('order_items');
  if (hasOrderItemsTable) {
    await knex.schema.renameTable('order_items', 'order_items_broken2');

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
      FROM order_items_broken2
    `);

    await knex.schema.dropTable('order_items_broken2');
  }

  const hasOrderMessagesTable = await knex.schema.hasTable('order_messages');
  if (hasOrderMessagesTable) {
    await knex.schema.renameTable('order_messages', 'order_messages_broken2');
    
    await knex.schema.createTable('order_messages', (table) => {
      table.increments('id').primary();
      table.integer('order_id').unsigned().notNullable().references('id').inTable('orders').onDelete('CASCADE').onUpdate('CASCADE');
      table.enu('sender_type', ['merchant', 'customer']).notNullable();
      table.text('message').notNullable();
      table.boolean('is_system').defaultTo(false);
      table.timestamps(true, true);
    });

    await knex.raw(`
      INSERT INTO order_messages (id, order_id, sender_type, message, is_system, created_at, updated_at)
      SELECT id, order_id, sender_type, message, is_system, created_at, updated_at
      FROM order_messages_broken2
    `);

    await knex.schema.dropTable('order_messages_broken2');
  }
  
  // also reviews point to orders
  const hasReviewsTable = await knex.schema.hasTable('reviews');
  if (hasReviewsTable) {
    await knex.schema.renameTable('reviews', 'reviews_broken2');

    await knex.schema.createTable('reviews', (table) => {
      table.increments('id').primary();
      table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE').onUpdate('CASCADE');
      table.integer('store_id').unsigned().references('id').inTable('stores').onDelete('CASCADE').onUpdate('CASCADE');
      table.integer('product_id').unsigned().references('id').inTable('products').onDelete('CASCADE').onUpdate('CASCADE');
      table.integer('order_id').unsigned().references('id').inTable('orders').onDelete('SET NULL').onUpdate('CASCADE');
      table.integer('rating').notNullable();
      table.text('comment');
      table.timestamps(true, true);
    });

    await knex.raw(`
      INSERT INTO reviews (id, user_id, store_id, product_id, order_id, rating, comment, created_at, updated_at)
      SELECT id, user_id, store_id, product_id, order_id, rating, comment, created_at, updated_at
      FROM reviews_broken2
    `);

    await knex.schema.dropTable('reviews_broken2');
  }

  await knex.raw('PRAGMA foreign_keys = ON');
};

exports.down = async function down(knex) {
  // Not implemented
};
