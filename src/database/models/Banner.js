const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');
const Store = require('./Store');

class Banner extends Model {}

Banner.init(
  {
    imageUrl: {
      field: 'image_url',
      type: DataTypes.STRING,
      allowNull: false
    },
    storeId: {
      field: 'store_id',
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'stores',
        key: 'id'
      }
    },
    title: {
      type: DataTypes.STRING,
      allowNull: true
    },
    linkUrl: {
      field: 'link_url',
      type: DataTypes.STRING(500),
      allowNull: true
    },
    isActive: {
      field: 'is_active',
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    position: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    }
  },
  {
    sequelize,
    modelName: 'Banner',
    tableName: 'banners',
    underscored: true
  }
);

Banner.belongsTo(Store, { foreignKey: 'storeId', as: 'store' });

module.exports = Banner;
