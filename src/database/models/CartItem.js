const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class CartItem extends Model {}

CartItem.init(
  {
    cartId: {
      field: 'cart_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    productId: {
      field: 'product_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    productName: {
      field: 'product_name',
      type: DataTypes.STRING(200),
      allowNull: true
    },
    productImageUrl: {
      field: 'product_image_url',
      type: DataTypes.STRING(500),
      allowNull: true
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    unitPrice: {
      field: 'unit_price',
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    lineTotal: {
      field: 'line_total',
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    }
  },
  {
    sequelize,
    modelName: 'CartItem',
    tableName: 'cart_items',
    underscored: true
  }
);

module.exports = CartItem;