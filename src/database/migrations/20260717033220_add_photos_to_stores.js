exports.up = function(knex) {
  return knex.schema.table('stores', function(table) {
    table.string('logo_url', 500).nullable();
    table.jsonb('photos').nullable();
  });
};

exports.down = function(knex) {
  return knex.schema.table('stores', function(table) {
    table.dropColumn('logo_url');
    table.dropColumn('photos');
  });
};
