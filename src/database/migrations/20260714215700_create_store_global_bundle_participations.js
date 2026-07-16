exports.up = async function(knex) {
  await knex.schema.createTable('store_global_bundle_participations', table => {
    table.increments('id').primary();
    table.integer('store_id').notNullable().references('id').inTable('stores').onDelete('CASCADE');
    table.integer('bundle_id').notNullable().references('id').inTable('store_bundles').onDelete('CASCADE');
    table.string('status').notNullable().defaultTo('pending'); // 'pending', 'accepted', 'rejected'
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    
    // Un store solo puede tener una participación por bundle global
    table.unique(['store_id', 'bundle_id']);
  });
};

exports.down = async function(knex) {
  await knex.schema.dropTable('store_global_bundle_participations');
};
