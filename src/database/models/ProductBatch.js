const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class ProductBatch extends Model {}

ProductBatch.init(
  {
    storeProductId: {
      field: 'store_product_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    expirationDate: {
      field: 'expiration_date',
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    isOnSale: {
      field: 'is_on_sale',
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    salePrice: {
      field: 'sale_price',
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'ProductBatch',
    tableName: 'product_batches',
    underscored: true
  }
);

module.exports = ProductBatch;
