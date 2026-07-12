exports.up = async function up(knex) {
  const hasStoresTable = await knex.schema.hasTable('stores');
  if (!hasStoresTable) {
    return;
  }

  const hasMerchantColumn = await knex.schema.hasColumn('stores', 'merchant_id');
  if (!hasMerchantColumn) {
    await knex.schema.alterTable('stores', (table) => {
      table.integer('merchant_id').unsigned().references('id').inTable('users').onDelete('SET NULL').onUpdate('CASCADE').unique();
    });
  }
};

exports.down = async function down(knex) {
  const hasStoresTable = await knex.schema.hasTable('stores');
  if (!hasStoresTable) {
    return;
  }

  const hasMerchantColumn = await knex.schema.hasColumn('stores', 'merchant_id');
  if (hasMerchantColumn) {
    await knex.schema.alterTable('stores', (table) => {
      table.dropColumn('merchant_id');
    });
  }
};