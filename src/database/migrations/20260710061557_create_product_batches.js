/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
  return knex.schema.createTable('product_batches', (table) => {
    table.increments('id').primary();
    table.integer('store_product_id').unsigned().notNullable();
    table.foreign('store_product_id').references('store_products.id').onDelete('CASCADE');
    table.integer('quantity').notNullable().defaultTo(0);
    table.date('expiration_date').nullable();
    table.boolean('is_on_sale').defaultTo(false);
    table.decimal('sale_price', 12, 2).nullable();
    table.timestamps(true, true);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropTableIfExists('product_batches');
};
