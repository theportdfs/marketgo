const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class Review extends Model {}

Review.init(
  {
    userId: {
      field: 'user_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    storeId: {
      field: 'store_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    productId: {
      field: 'product_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    orderId: {
      field: 'order_id',
      type: DataTypes.INTEGER,
      allowNull: true
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    isVerifiedPurchase: {
      field: 'is_verified_purchase',
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    status: {
      type: DataTypes.ENUM('published', 'hidden'),
      allowNull: false,
      defaultValue: 'published'
    }
  },
  {
    sequelize,
    modelName: 'Review',
    tableName: 'reviews',
    underscored: true
  }
);

module.exports = Review;