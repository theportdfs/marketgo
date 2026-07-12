const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class Cart extends Model {}

Cart.init(
  {
    userId: {
      field: 'user_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    storeId: {
      field: 'store_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    couponId: {
      field: 'coupon_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('active', 'converted', 'abandoned'),
      allowNull: false,
      defaultValue: 'active'
    },
    subtotal: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    discountTotal: {
      field: 'discount_total',
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    total: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    expiresAt: {
      field: 'expires_at',
      type: DataTypes.DATE,
      allowNull: true
    },
    convertedOrderId: {
      field: 'converted_order_id',
      type: DataTypes.INTEGER,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'Cart',
    tableName: 'carts',
    underscored: true
  }
);

module.exports = Cart;