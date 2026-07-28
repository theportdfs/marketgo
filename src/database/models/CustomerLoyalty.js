const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class CustomerLoyalty extends Model {}

CustomerLoyalty.init(
  {
    userId: {
      field: 'user_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    storeId: {
      field: 'store_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    stampsCount: {
      field: 'stamps_count',
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    rewardsClaimed: {
      field: 'rewards_claimed',
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    }
  },
  {
    sequelize,
    modelName: 'CustomerLoyalty',
    tableName: 'customer_loyalties',
    underscored: true
  }
);

module.exports = CustomerLoyalty;
