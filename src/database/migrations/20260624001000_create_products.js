exports.up = async function up(knex) {
  await knex.schema.createTable('products', (table) => {
    table.increments('id').primary();
    table.string('sku', 100).notNullable().unique();
    table.string('name', 200).notNullable();
    table.text('description');
    table.decimal('price', 12, 2).notNullable();
    table.integer('stock').notNullable().defaultTo(0);
    table.string('image_url', 500);
    table.enu('status', ['active', 'inactive']).notNullable().defaultTo('active');
    table.timestamps(true, true);
  });
};

exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('products');
};
