const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../../config/database');

class Invoice extends Model {}

Invoice.init(
  {
    orderId: {
      field: 'order_id',
      type: DataTypes.INTEGER,
      allowNull: false
    },
    invoiceNumber: {
      field: 'invoice_number',
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    customerName: {
      field: 'customer_name',
      type: DataTypes.STRING(100),
      allowNull: true
    },
    customerDocument: {
      field: 'customer_document',
      type: DataTypes.STRING(50),
      allowNull: true
    },
    totalAmount: {
      field: 'total_amount',
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    pdfUrl: {
      field: 'pdf_url',
      type: DataTypes.STRING,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'Invoice',
    tableName: 'invoices',
    underscored: true
  }
);

module.exports = Invoice;
