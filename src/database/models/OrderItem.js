const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class OrderItem extends Model {}

OrderItem.init(
  {
    orderId: {
      field: 'order_id',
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
    modelName: 'OrderItem',
    tableName: 'order_items',
    underscored: true
  }
);

module.exports = OrderItem;
