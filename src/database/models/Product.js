const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class Product extends Model {}

Product.init(
  {
    sku: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: 'General'
    },
    imageUrl: {
      field: 'image_url',
      type: DataTypes.STRING(500),
      allowNull: true
    },
    storeId: {
      field: 'store_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    unitType: {
      field: 'unit_type',
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'unit'
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      allowNull: false,
      defaultValue: 'active'
    }
  },
  {
    sequelize,
    modelName: 'Product',
    tableName: 'products',
    underscored: true
  }
);

module.exports = Product;
