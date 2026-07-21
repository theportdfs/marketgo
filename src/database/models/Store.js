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