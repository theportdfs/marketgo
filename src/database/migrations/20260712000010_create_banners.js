exports.up = function(knex) {
  return knex.schema.createTable('banners', function(table) {
    table.increments('id').primary();
    table.string('image_url').notNullable();
    table.integer('store_id').unsigned().nullable().references('id').inTable('stores').onDelete('SET NULL');
    table.string('title').nullable();
    table.boolean('is_active').defaultTo(true);
    table.integer('position').defaultTo(0);
    table.timestamps(true, true);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('banners');
};
