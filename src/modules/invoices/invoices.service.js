const PDFDocument = require('pdfkit');
const { Invoice, Order, OrderItem, Product, Store, User } = require('../../database/models');
const { uploadBufferToS3 } = require('../../shared/services/s3.service');

async function getInvoiceByOrderId(orderId) {
  return Invoice.findOne({ where: { orderId } });
}

async function createOrGetInvoice(orderId, { customerName, customerDocument }) {
  // 1. Check if invoice already exists
  let invoice = await getInvoiceByOrderId(orderId);
  if (invoice) {
    return invoice; // If already generated, return it
  }

  // 2. Fetch full order details
  const order = await Order.findByPk(orderId, {
    include: [
      {
        model: OrderItem,
        as: 'items',
        include: [{ model: Product, as: 'product' }]
      },
      {
        model: Store,
        as: 'store'
      },
      {
        model: User,
        as: 'user'
      }
    ]
  });

  if (!order) {
    throw new Error('La orden no existe');
  }

  // 3. Generate a unique Invoice Number
  const invoiceNumber = `FAC-${Date.now()}-${order.id}`;

  // 4. Generate PDF buffer
  const pdfBuffer = await generatePDFBuffer(order, invoiceNumber, customerName, customerDocument);

  // 5. Upload to S3
  const fileName = `${invoiceNumber}.pdf`;
  const folderPath = `invoices/stores/${order.storeId}/`;
  const pdfUrl = await uploadBufferToS3(pdfBuffer, fileName, 'application/pdf', folderPath);

  // 6. Save in DB
  invoice = await Invoice.create({
    orderId: order.id,
    invoiceNumber,
    customerName: customerName || (order.user ? order.user.name : 'Cliente Anónimo'),
    customerDocument: customerDocument || null,
    totalAmount: order.total,
    pdfUrl
  });

  return invoice;
}

/**
 * Generates a PDF in memory and returns a Promise resolving to a Buffer
 */
function generatePDFBuffer(order, invoiceNumber, customerName, customerDocument) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // --- PDF CONTENT ---
      
      // Store Header
      doc.fontSize(20).font('Helvetica-Bold').text(order.store.name || 'Mi Tienda', { align: 'center' });
      doc.fontSize(10).font('Helvetica').text(`Dirección: ${order.store.address || 'N/A'}`, { align: 'center' });
      if (order.store.phone) {
        doc.text(`Teléfono: ${order.store.phone}`, { align: 'center' });
      }
      doc.moveDown();

      // Invoice Details
      doc.fontSize(14).font('Helvetica-Bold').text(`Factura de Venta`, { align: 'center' });
      doc.moveDown();
      
      doc.fontSize(10).font('Helvetica');
      doc.text(`Factura No: ${invoiceNumber}`);
      doc.text(`Fecha: ${new Date().toLocaleString('es-CO')}`);
      doc.text(`Pedido No: #${order.orderNumber || order.id}`);
      doc.text(`Tipo de Pedido: ${order.type === 'pos' ? 'Punto de Venta (Presencial)' : 'Pedido en Línea'}`);
      doc.moveDown();

      // Customer Details
      const finalCustomerName = customerName || (order.user ? order.user.name : 'Cliente Anónimo');
      doc.font('Helvetica-Bold').text('Datos del Cliente:');
      doc.font('Helvetica').text(`Nombre: ${finalCustomerName}`);
      if (customerDocument) {
        doc.text(`Documento (CC/NIT): ${customerDocument}`);
      }
      doc.moveDown();

      // Table Header
      const tableTop = doc.y;
      doc.font('Helvetica-Bold');
      doc.text('Producto', 50, tableTop);
      doc.text('Cant', 250, tableTop);
      doc.text('Precio Unit.', 320, tableTop);
      doc.text('Total', 420, tableTop);
      
      doc.moveTo(50, tableTop + 15).lineTo(500, tableTop + 15).stroke();
      
      // Table Rows
      let rowY = tableTop + 25;
      doc.font('Helvetica');
      
      for (const item of order.items) {
        const productName = item.product ? item.product.name : 'Producto Eliminado';
        
        doc.text(productName.substring(0, 30), 50, rowY);
        doc.text(item.quantity.toString(), 250, rowY);
        doc.text(`$${Number(item.price).toLocaleString('es-CO')}`, 320, rowY);
        doc.text(`$${(Number(item.price) * item.quantity).toLocaleString('es-CO')}`, 420, rowY);
        
        rowY += 20;
        
        // Pagination logic if too many items
        if (rowY > 700) {
          doc.addPage();
          rowY = 50;
        }
      }

      // Totals
      doc.moveTo(50, rowY).lineTo(500, rowY).stroke();
      rowY += 15;
      
      doc.font('Helvetica-Bold');
      doc.text('Subtotal:', 320, rowY);
      doc.text(`$${Number(order.subtotal).toLocaleString('es-CO')}`, 420, rowY);
      
      if (Number(order.deliveryFee) > 0) {
        rowY += 20;
        doc.text('Costo Domicilio:', 320, rowY);
        doc.text(`$${Number(order.deliveryFee).toLocaleString('es-CO')}`, 420, rowY);
      }
      
      rowY += 25;
      doc.fontSize(14);
      doc.text('TOTAL:', 320, rowY);
      doc.text(`$${Number(order.total).toLocaleString('es-CO')}`, 420, rowY);

      doc.moveDown(3);
      doc.fontSize(10).font('Helvetica-Oblique').text('¡Gracias por su compra!', { align: 'center' });

      // Finalize PDF file
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = {
  createOrGetInvoice,
  getInvoiceByOrderId
};
