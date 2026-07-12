exports.up = async function up(knex) {
  await knex.schema.createTable('stores', (table) => {
    table.increments('id').primary();
    table.string('name', 200).notNullable();
    table.string('slug', 200).notNullable().unique();
    table.string('address', 255).notNullable();
    table.string('neighborhood', 120);
    table.string('city', 120).notNullable();
    table.string('state', 120).notNullable();
    table.string('postal_code', 20);
    table.decimal('latitude', 10, 7);
    table.decimal('longitude', 10, 7);
    table.decimal('service_radius_km', 10, 2).notNullable().defaultTo(5);
    table.string('phone', 50);
    table.text('opening_hours');
    table.boolean('is_active').notNullable().defaultTo(true);
    table.timestamps(true, true);
  });
};

exports.down = async function down(knex) {
  await knex.schema.dropTableIfExists('stores');
};