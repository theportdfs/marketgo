const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class Company extends Model {}

Company.init(
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    ownerUserId: {
      field: 'owner_user_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    logoUrl: {
      field: 'logo_url',
      type: DataTypes.STRING,
      allowNull: true
    },
    taxId: {
      field: 'tax_id',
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
    modelName: 'Company',
    tableName: 'companies',
    underscored: true
  }
);

module.exports = Company;
