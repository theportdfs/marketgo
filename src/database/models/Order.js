const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class Order extends Model {}

Order.init(
  {
    userId: {
      field: 'user_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    type: {
      type: DataTypes.ENUM('online', 'pos'),
      allowNull: false,
      defaultValue: 'online'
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
    cartId: {
      field: 'cart_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    orderNumber: {
      field: 'order_number',
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending'
    },
    fulfillmentType: {
      field: 'fulfillment_type',
      type: DataTypes.ENUM('delivery', 'pickup'),
      allowNull: false
    },
    subtotal: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    deliveryFee: {
      field: 'delivery_fee',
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
    paymentMethod: {
      field: 'payment_method',
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'cash'
    },
    paymentStatus: {
      field: 'payment_status',
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending'
    },
    adjustmentData: {
      field: 'adjustment_data',
      type: DataTypes.JSON,
      allowNull: true
    },
    adjustmentStatus: {
      field: 'adjustment_status',
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'none'
    },
    cashierId: {
      field: 'cashier_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    cashierTerminal: {
      field: 'cashier_terminal',
      type: DataTypes.STRING,
      allowNull: true
    },
    paymentVoucherUrl: {
      field: 'payment_voucher_url',
      type: DataTypes.STRING(500),
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'Order',
    tableName: 'orders',
    underscored: true
  }
);

module.exports = Order;
