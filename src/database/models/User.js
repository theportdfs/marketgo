const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class User extends Model {}

User.init(
  {
    name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(190),
      allowNull: false,
      unique: true
    },
    phone: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    passwordHash: {
      field: 'password_hash',
      type: DataTypes.STRING(255),
      allowNull: false
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'customer'
    },
    companyId: {
      field: 'company_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    storeId: {
      field: 'store_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    cashierTerminal: {
      field: 'cashier_terminal',
      type: DataTypes.STRING,
      allowNull: true
    },
    isActive: {
      field: 'is_active',
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    underscored: true
  }
);

module.exports = User;
