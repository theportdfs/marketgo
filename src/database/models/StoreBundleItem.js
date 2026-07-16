const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class StoreBundleItem extends Model {}

StoreBundleItem.init(
  {
    bundleId: {
      field: 'bundle_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    productId: {
      field: 'product_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    }
  },
  {
    sequelize,
    modelName: 'StoreBundleItem',
    tableName: 'store_bundle_items',
    underscored: true
  }
);

module.exports = StoreBundleItem;
