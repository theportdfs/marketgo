const cron = require('node-cron');
const { ProductBatch, StoreProduct, Product, Notification } = require('../database/models');
const { Op } = require('sequelize');
const { getIO } = require('../shared/services/socket.service');

function startInventoryAlertsJob() {
  // Run every day at 08:00 AM
  cron.schedule('0 8 * * *', async () => {
    console.log('Running inventory alerts job...');
    try {
      const today = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(today.getDate() + 7);

      // Find batches expiring within 7 days
      const expiringBatches = await ProductBatch.findAll({
        where: {
          expirationDate: {
            [Op.between]: [today, nextWeek]
          }
        },
        include: [
          {
            model: StoreProduct,
            as: 'storeProduct',
            include: [
              {
                model: Product,
                as: 'product'
              }
            ]
          }
        ]
      });

      console.log(`Found ${expiringBatches.length} expiring batches.`);

      for (const batch of expiringBatches) {
        if (!batch.storeProduct || !batch.storeProduct.storeId) continue;
        const storeId = batch.storeProduct.storeId;
        
        // Check if there is already an unread notification for this batch to prevent spam
        const existingAlert = await Notification.findOne({
          where: {
            storeId,
            type: 'alert',
            isRead: false,
            message: {
              [Op.like]: `%Lote #${batch.id}%`
            }
          }
        });

        if (!existingAlert) {
          const notification = await Notification.create({
            storeId,
            title: 'Lote próximo a vencer',
            message: `Atención: Un lote de ${batch.quantity} unidades de "${batch.storeProduct.product.name}" (Lote #${batch.id}) vence el ${new Date(batch.expirationDate).toLocaleDateString()}. Entra a tu inventario para ponerlo en oferta.`,
            type: 'warning'
          });

          // If we have access to io instance, emit to store room
          try {
            const io = getIO();
            io.to(`store:${storeId}`).emit('new_notification', notification);
          } catch(e) {
            console.log('Socket issue:', e.message);
          }
        }
      }
    } catch (error) {
      console.error('Error running inventory alerts job:', error);
    }
  });
}

module.exports = {
  startInventoryAlertsJob
};
