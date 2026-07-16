const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class StoreGlobalBundleParticipation extends Model {}

StoreGlobalBundleParticipation.init({
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  storeId: {
    field: 'store_id',
    type: DataTypes.INTEGER,
    allowNull: false
  },
  bundleId: {
    field: 'bundle_id',
    type: DataTypes.INTEGER,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
    allowNull: false,
    defaultValue: 'pending'
  }
}, {
  sequelize,
  modelName: 'StoreGlobalBundleParticipation',
  tableName: 'store_global_bundle_participations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = StoreGlobalBundleParticipation;
