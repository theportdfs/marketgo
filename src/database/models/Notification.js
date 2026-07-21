const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class Notification extends Model {}

Notification.init(
  {
    storeId: {
      field: 'store_id',
      type: DataTypes.INTEGER,
      allowNull: true // If null, it's a global/admin notification
    },
    userId: {
      field: 'user_id',
      type: DataTypes.INTEGER,
      allowNull: true // If null, it targets the store in general
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'info' // e.g., 'alert', 'info', 'success', 'warning'
    },
    isRead: {
      field: 'is_read',
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  },
  {
    sequelize,
    modelName: 'Notification',
    tableName: 'notifications',
    underscored: true
  }
);

module.exports = Notification;
