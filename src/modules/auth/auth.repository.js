const { User } = require('../../database/models');

async function findByEmail(email) {
  return User.findOne({ where: { email } });
}

async function createUser(payload) {
  return User.create(payload);
}

module.exports = {
  findByEmail,
  createUser
};