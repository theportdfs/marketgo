const invoicesService = require('./invoices.service');

async function generateInvoice(req, res, next) {
  try {
    const { orderId } = req.params;
    const { customerName, customerDocument } = req.body;
    
    // Aquí podríamos validar que la tienda o el cliente tienen acceso a esta orden,
    // pero por ahora confiaremos en la lógica base o se puede agregar el check.
    
    const invoice = await invoicesService.createOrGetInvoice(orderId, {
      customerName,
      customerDocument
    });
    
    res.status(200).json(invoice);
  } catch (error) {
    next(error);
  }
}

async function downloadInvoice(req, res, next) {
  try {
    const { orderId } = req.params;
    const invoice = await invoicesService.getInvoiceByOrderId(orderId);
    
    if (!invoice) {
      return res.status(404).json({ message: 'Factura no encontrada para esta orden' });
    }
    
    if (!invoice.pdfUrl) {
      return res.status(400).json({ message: 'El PDF de la factura aún no se ha generado' });
    }
    
    // Si la URL es de S3, redirigimos al cliente a esa URL para que lo vea/descargue.
    res.redirect(invoice.pdfUrl);
    
  } catch (error) {
    next(error);
  }
}

module.exports = {
  generateInvoice,
  downloadInvoice
};
