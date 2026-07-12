const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class MasterProduct extends Model {}

MasterProduct.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
        },
        barcode: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        brand: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        imageUrl: {
            field: 'image_url',
            type: DataTypes.STRING,
        }    
    }
)