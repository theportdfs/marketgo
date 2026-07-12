exports.up = async function up(knex) {
  // SQLite supporta DROP COLUMN desde 3.35.0, si falla, Knex hace rebuild (o requiere knex 0.95+)
  await knex.schema.alterTable('products', (table) => {
    table.dropColumn('price');
    table.dropColumn('stock');
  });

  await knex.schema.createTable('store_products', (table) => {
    table.increments('id').primary();
    table.integer('store_id').unsigned().notNullable()
      .references('id').inTable('stores')
      .onDelete('CASCADE')
      .onUpdate('CASCADE');
    table.integer('product_id').unsigned().notNullable()
      .references('id').inTable('products')
      .onDelete('CASCADE')
      .onUpdate('CASCADE');
    table.decimal('price', 12, 2).notNullable();
    table.integer('stock').notNullable().defaultTo(0);
    table.boolean('is_active').notNullable().defaultTo(true);
    table.timestamps(true, true);
    
    // Evitar que una tienda tenga el mismo producto duplicado
    table.unique(['store_id', 'product_id']);
  });
};

exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('store_products');
  
  await knex.schema.alterTable('products', (table) => {
    table.decimal('price', 12, 2).notNullable().defaultTo(0);
    table.integer('stock').notNullable().defaultTo(0);
  });
};
