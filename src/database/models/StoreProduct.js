const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class StoreProduct extends Model {}

StoreProduct.init(
  {
    storeId: {
      field: 'store_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    productId: {
      field: 'product_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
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
    modelName: 'StoreProduct',
    tableName: 'store_products',
    underscored: true
  }
);

module.exports = StoreProduct;
