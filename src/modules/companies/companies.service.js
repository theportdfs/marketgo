const companiesRepository = require('./companies.repository');

async function createCompany(ownerUserId, payload) {
  if (!payload.name) {
    throw new Error('El nombre de la empresa / marca es obligatorio');
  }
  const targetUserId = payload.ownerUserId || ownerUserId;
  return companiesRepository.createCompany(targetUserId, payload);
}

async function getMyCompany(user) {
  let company = await companiesRepository.getCompanyByOwner(user.id);
  if (!company && user.companyId) {
    const { Company, Store, User } = require('../../database/models');
    company = await Company.findOne({
      where: { id: user.companyId },
      include: [
        { model: Store, as: 'branches' },
        { model: User, as: 'staff', attributes: ['id', 'name', 'email', 'role', 'storeId', 'cashierTerminal', 'isActive'] }
      ]
    });
  }
  return company || null;
}

async function createBranch(user, payload) {
  const company = await getMyCompany(user);
  if (!company) {
    const error = new Error('No tienes una empresa registrada');
    error.status = 404;
    throw error;
  }
  return companiesRepository.createBranch(company.id, payload);
}

async function createCashier(user, payload) {
  const company = await getMyCompany(user);
  if (!company) {
    const error = new Error('No tienes una empresa registrada');
    error.status = 404;
    throw error;
  }
  if (!payload.name || !payload.email || !payload.password || !payload.storeId) {
    throw new Error('Nombre, email, contraseña y sucursal son requeridos');
  }
  return companiesRepository.createCashier(company.id, payload);
}

async function getCompanyAnalytics(user) {
  const company = await getMyCompany(user);
  if (!company) {
    return { totalSales: 0, branches: [], cashierStats: [] };
  }
  return companiesRepository.getCompanyAnalytics(company.id);
}

module.exports = {
  createCompany,
  getMyCompany,
  createBranch,
  createCashier,
  getCompanyAnalytics
};
