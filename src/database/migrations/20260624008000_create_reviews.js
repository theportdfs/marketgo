exports.up = async function up(knex) {
  await knex.schema.createTable('reviews', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('RESTRICT').onUpdate('CASCADE');
    table.integer('store_id').unsigned().references('id').inTable('stores').onDelete('SET NULL').onUpdate('CASCADE');
    table.integer('product_id').unsigned().references('id').inTable('products').onDelete('SET NULL').onUpdate('CASCADE');
    table.integer('order_id').unsigned().references('id').inTable('orders').onDelete('SET NULL').onUpdate('CASCADE');
    table.integer('rating').notNullable();
    table.string('title', 150);
    table.text('comment');
    table.boolean('is_verified_purchase').notNullable().defaultTo(false);
    table.enu('status', ['published', 'hidden']).notNullable().defaultTo('published');
    table.timestamps(true, true);
  });
};

exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('reviews');
};