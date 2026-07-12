exports.up = async function up(knex) {
  const hasCartsTable = await knex.schema.hasTable('carts');
  if (!hasCartsTable) {
    return;
  }

  const hasCartItemsTable = await knex.schema.hasTable('cart_items');

  await knex.raw('PRAGMA foreign_keys = OFF');

  if (hasCartItemsTable) {
    await knex.schema.renameTable('cart_items', 'cart_items_old');
  }

  await knex.schema.renameTable('carts', 'carts_old');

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

  await knex.raw(`
    INSERT INTO carts (id, user_id, store_id, coupon_id, status, subtotal, discount_total, total, notes, expires_at, converted_order_id, created_at, updated_at)
    SELECT id, user_id, store_id, coupon_id, status, subtotal, discount_total, total, notes, expires_at, converted_order_id, created_at, updated_at
    FROM carts_old
  `);

  if (hasCartItemsTable) {
    await knex.schema.createTable('cart_items', (table) => {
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
      INSERT INTO cart_items (id, cart_id, product_id, product_name, product_image_url, quantity, unit_price, line_total, created_at, updated_at)
      SELECT id, cart_id, product_id, product_name, product_image_url, quantity, unit_price, line_total, created_at, updated_at
      FROM cart_items_old
    `);

    await knex.schema.dropTable('cart_items_old');
  }

  await knex.schema.dropTable('carts_old');
  await knex.raw('PRAGMA foreign_keys = ON');
};

exports.down = async function down(knex) {
  const hasCartsTable = await knex.schema.hasTable('carts');
  if (!hasCartsTable) {
    return;
  }

  const hasCartItemsTable = await knex.schema.hasTable('cart_items');

  await knex.raw('PRAGMA foreign_keys = OFF');

  if (hasCartItemsTable) {
    await knex.schema.renameTable('cart_items', 'cart_items_new');
  }

  await knex.schema.renameTable('carts', 'carts_new');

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

  await knex.raw(`
    INSERT INTO carts (id, user_id, store_id, coupon_id, status, subtotal, discount_total, total, notes, expires_at, converted_order_id, created_at, updated_at)
    SELECT id, user_id, store_id, coupon_id, status, subtotal, discount_total, total, notes, expires_at, converted_order_id, created_at, updated_at
    FROM carts_new
  `);

  if (hasCartItemsTable) {
    await knex.schema.createTable('cart_items', (table) => {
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
      INSERT INTO cart_items (id, cart_id, product_id, product_name, product_image_url, quantity, unit_price, line_total, created_at, updated_at)
      SELECT id, cart_id, product_id, product_name, product_image_url, quantity, unit_price, line_total, created_at, updated_at
      FROM cart_items_new
    `);

    await knex.schema.dropTable('cart_items_new');
  }

  await knex.schema.dropTable('carts_new');
  await knex.raw('PRAGMA foreign_keys = ON');
};