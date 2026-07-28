const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class Store extends Model {}

Store.init(
  {
    name: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    slug: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: true
    },
    address: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    neighborhood: {
      type: DataTypes.STRING(120),
      allowNull: true
    },
    city: {
      type: DataTypes.STRING(120),
      allowNull: false
    },
    state: {
      type: DataTypes.STRING(120),
      allowNull: false
    },
    merchantId: {
      field: 'merchant_id',
      type: DataTypes.INTEGER,
      allowNull: true,
      unique: true
    },
    companyId: {
      field: 'company_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    postalCode: {
      field: 'postal_code',
      type: DataTypes.STRING(20),
      allowNull: true
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: true
    },
    longitude: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: true
    },
    serviceRadiusKm: {
      field: 'service_radius_km',
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 5
    },
    phone: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    logoUrl: {
      field: 'logo_url',
      type: DataTypes.STRING(500),
      allowNull: true
    },
    photos: {
      type: DataTypes.JSON,
      allowNull: true
    },
    openingHours: {
      field: 'opening_hours',
      type: DataTypes.TEXT,
      allowNull: true
    },
    isActive: {
      field: 'is_active',
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    hasDelivery: {
      field: 'has_delivery',
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    lowStockThreshold: {
      field: 'low_stock_threshold',
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 5
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: 'Minimercado'
    },
    bankInfo: {
      field: 'bank_info',
      type: DataTypes.TEXT,
      allowNull: true
    },
    paymentQrUrl: {
      field: 'payment_qr_url',
      type: DataTypes.STRING(500),
      allowNull: true
    },
    loyaltyEnabled: {
      field: 'loyalty_enabled',
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    loyaltyStampsThreshold: {
      field: 'loyalty_stamps_threshold',
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 10
    },
    loyaltyRewardDescription: {
      field: 'loyalty_reward_description',
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: '$5.000 de descuento'
    }
  },
  {
    sequelize,
    modelName: 'Store',
    tableName: 'stores',
    underscored: true
  }
);

module.exports = Store;