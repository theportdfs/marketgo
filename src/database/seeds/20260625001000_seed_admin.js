const bcrypt = require('bcrypt');

exports.seed = async function seed(knex) {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@mail.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin12345!';

  const existingAdmin = await knex('users').where({ email: adminEmail }).first();
  if (existingAdmin) {
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await knex('users').insert({
    name: 'Administrador',
    email: adminEmail,
    phone: null,
    password_hash: passwordHash,
    role: 'admin',
    is_active: true
  });
};