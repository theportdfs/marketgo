exports.up = async function(knex) {
  await knex.schema.alterTable('banners', table => {
    table.string('link_url', 500).nullable();
  });
  
  await knex.schema.alterTable('store_bundles', table => {
    table.integer('store_id').nullable().alter();
  });
};

exports.down = async function(knex) {
  await knex.schema.alterTable('banners', table => {
    table.dropColumn('link_url');
  });
  
  await knex.schema.alterTable('store_bundles', table => {
    table.integer('store_id').notNullable().alter();
  });
};
