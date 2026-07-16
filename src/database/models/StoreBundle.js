const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class StoreBundle extends Model {}

StoreBundle.init(
  {
    storeId: {
      field: 'store_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    imageUrl: {
      field: 'image_url',
      type: DataTypes.STRING(500),
      allowNull: true
    },
    isActive: {
      field: 'is_active',
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    discountPercentage: {
      field: 'discount_percentage',
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    }
  },
  {
    sequelize,
    modelName: 'StoreBundle',
    tableName: 'store_bundles',
    underscored: true
  }
);

module.exports = StoreBundle;
