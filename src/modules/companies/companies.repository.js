const { Company, Store, User, Order, OrderItem, sequelize } = require('../../database/models');
const bcrypt = require('bcrypt');

async function createCompany(ownerUserId, payload) {
  const transaction = await sequelize.transaction();
  try {
    const company = await Company.create({
      name: payload.name,
      ownerUserId,
      taxId: payload.taxId || null,
      logoUrl: payload.logoUrl || null
    }, { transaction });

    await User.update({
      role: 'company_admin',
      companyId: company.id
    }, {
      where: { id: ownerUserId },
      transaction
    });

    await transaction.commit();
    return company;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

async function getCompanyByOwner(ownerUserId) {
  return Company.findOne({
    where: { ownerUserId },
    include: [
      { model: Store, as: 'branches' },
      { 
        model: User, 
        as: 'staff',
        attributes: ['id', 'name', 'email', 'role', 'storeId', 'cashierTerminal', 'isActive']
      }
    ]
  });
}

async function createBranch(companyId, storePayload) {
  const transaction = await sequelize.transaction();
  try {
    let merchantId = null;

    if (storePayload.managerEmail && storePayload.managerPassword) {
      const existing = await User.findOne({ where: { email: storePayload.managerEmail } });
      if (existing) {
        merchantId = existing.id;
      } else {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(storePayload.managerPassword, salt);
        const manager = await User.create({
          name: storePayload.managerName || `Encargado ${storePayload.name}`,
          email: storePayload.managerEmail,
          passwordHash,
          role: 'merchant',
          companyId
        }, { transaction });
        merchantId = manager.id;
      }
    }

    const storeData = {
      name: storePayload.name,
      address: storePayload.address || 'Dirección Principal',
      city: storePayload.city || 'Ciudad',
      state: storePayload.state || 'Departamento',
      merchantId,
      companyId,
      slug: storePayload.slug || `${storePayload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`
    };

    const store = await Store.create(storeData, { transaction });

    if (merchantId) {
      await User.update({ storeId: store.id }, { where: { id: merchantId }, transaction });
    }

    await transaction.commit();
    return store;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

async function createCashier(companyId, payload) {
  const existing = await User.findOne({ where: { email: payload.email } });
  if (existing) {
    throw new Error('El correo ya está registrado en el sistema');
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(payload.password, salt);

  return User.create({
    name: payload.name,
    email: payload.email,
    phone: payload.phone || null,
    passwordHash,
    role: 'cashier',
    companyId,
    storeId: payload.storeId,
    cashierTerminal: payload.cashierTerminal || 'Caja 1'
  });
}

async function getCompanyAnalytics(companyId) {
  const branches = await Store.findAll({ where: { companyId } });
  const branchIds = branches.map(b => b.id);

  if (branchIds.length === 0) {
    return { branches: [], cashierStats: [], totalSales: 0 };
  }

  const { Op } = require('sequelize');
  const orders = await Order.findAll({
    where: {
      storeId: { [Op.in]: branchIds },
      status: { [Op.ne]: 'cancelled' }
    },
    include: [
      { model: Store, as: 'store', attributes: ['id', 'name'] },
      { model: User, as: 'cashier', attributes: ['id', 'name'] }
    ]
  });

  let totalSales = 0;
  const branchMap = {};
  const cashierMap = {};

  orders.forEach(o => {
    const val = Number(o.total || 0);
    totalSales += val;

    // Branch stats
    const bId = o.storeId;
    const bName = o.store?.name || `Sucursal #${bId}`;
    if (!branchMap[bId]) {
      branchMap[bId] = { storeId: bId, name: bName, total: 0, orderCount: 0 };
    }
    branchMap[bId].total += val;
    branchMap[bId].orderCount += 1;

    // Cashier & Terminal stats
    if (o.type === 'pos') {
      const termKey = `${bName} - ${o.cashierTerminal || 'Caja General'}`;
      if (!cashierMap[termKey]) {
        cashierMap[termKey] = {
          terminal: o.cashierTerminal || 'Caja General',
          branchName: bName,
          cashierName: o.cashier?.name || 'Operador POS',
          total: 0,
          orderCount: 0
        };
      }
      cashierMap[termKey].total += val;
      cashierMap[termKey].orderCount += 1;
    }
  });

  return {
    totalSales,
    branches: Object.values(branchMap),
    cashierStats: Object.values(cashierMap)
  };
}

module.exports = {
  createCompany,
  getCompanyByOwner,
  createBranch,
  createCashier,
  getCompanyAnalytics
};
