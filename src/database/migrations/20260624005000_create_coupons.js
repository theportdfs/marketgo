exports.up = async function up(knex) {
  await knex.schema.createTable('coupons', (table) => {
    table.increments('id').primary();
    table.integer('store_id').unsigned().references('id').inTable('stores').onDelete('SET NULL').onUpdate('CASCADE');
    table.integer('product_id').unsigned().references('id').inTable('products').onDelete('SET NULL').onUpdate('CASCADE');
    table.string('code', 50).notNullable().unique();
    table.string('title', 150).notNullable();
    table.text('description');
    table.enu('discount_type', ['percent', 'fixed']).notNullable();
    table.decimal('discount_value', 12, 2).notNullable();
    table.decimal('min_subtotal', 12, 2).notNullable().defaultTo(0);
    table.decimal('max_discount', 12, 2);
    table.enu('applies_to', ['order', 'product']).notNullable().defaultTo('order');
    table.timestamp('starts_at');
    table.timestamp('ends_at');
    table.integer('usage_limit');
    table.integer('usage_count').notNullable().defaultTo(0);
    table.boolean('is_active').notNullable().defaultTo(true);
    table.timestamps(true, true);
  });
};

exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('coupons');
};