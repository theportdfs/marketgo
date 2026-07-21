const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class OrderMessage extends Model {}

OrderMessage.init(
  {
    orderId: {
      field: 'order_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    senderType: {
      field: 'sender_type',
      type: DataTypes.ENUM('merchant', 'customer'),
      allowNull: false
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    isSystem: {
      field: 'is_system',
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  },
  {
    sequelize,
    modelName: 'OrderMessage',
    tableName: 'order_messages',
    underscored: true
  }
);

module.exports = OrderMessage;
