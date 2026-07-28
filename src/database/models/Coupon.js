const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class Coupon extends Model {}

Coupon.init(
  {
    storeId: {
      field: 'store_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    userId: {
      field: 'user_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    productId: {
      field: 'product_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    discountType: {
      field: 'discount_type',
      type: DataTypes.ENUM('percent', 'fixed'),
      allowNull: false
    },
    discountValue: {
      field: 'discount_value',
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    minSubtotal: {
      field: 'min_subtotal',
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    maxDiscount: {
      field: 'max_discount',
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true
    },
    appliesTo: {
      field: 'applies_to',
      type: DataTypes.ENUM('order', 'product'),
      allowNull: false,
      defaultValue: 'order'
    },
    startsAt: {
      field: 'starts_at',
      type: DataTypes.DATE,
      allowNull: true
    },
    endsAt: {
      field: 'ends_at',
      type: DataTypes.DATE,
      allowNull: true
    },
    usageLimit: {
      field: 'usage_limit',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    usageCount: {
      field: 'usage_count',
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
    modelName: 'Coupon',
    tableName: 'coupons',
    underscored: true
  }
);

module.exports = Coupon;