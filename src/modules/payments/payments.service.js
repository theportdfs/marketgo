const Order = require('../../database/models/Order');

class PaymentsService {
  /**
   * Simulates processing an authorization (funds hold).
   * @param {number} amount Total amount
   * @param {string} token Card token or similar
   * @returns {Promise<{success: boolean, transactionId?: string, error?: string}>}
   */
  async processAuthorization(amount, token) {
    return new Promise((resolve) => {
      // Simulate network delay
      setTimeout(() => {
        // If the token starts with "42", we simulate a successful authorization
        if (token && token.startsWith('42')) {
          resolve({
            success: true,
            transactionId: `txn_auth_${Date.now()}`
          });
        } else {
          resolve({
            success: false,
            error: 'Fondos insuficientes o tarjeta rechazada.'
          });
        }
      }, 1500); // 1.5s delay to simulate bank processing
    });
  }

  /**
   * Simulates capturing an authorized payment.
   * @param {number} orderId Order ID
   */
  async capturePayment(orderId) {
    try {
      const order = await Order.findByPk(orderId);
      if (order && order.paymentMethod === 'card_simulated' && order.paymentStatus === 'authorized') {
        order.paymentStatus = 'captured';
        await order.save();
        console.log(`[PaymentsService] Pago capturado para la orden ${orderId}`);
        // Here you would trigger real API call to Stripe/MercadoPago to capture
      }
    } catch (error) {
      console.error(`[PaymentsService] Error al capturar pago para orden ${orderId}`, error);
    }
  }

  /**
   * Simulates refunding/canceling an authorized or captured payment.
   * @param {number} orderId Order ID
   */
  async refundPayment(orderId) {
    try {
      const order = await Order.findByPk(orderId);
      if (order && order.paymentMethod === 'card_simulated' && ['authorized', 'captured'].includes(order.paymentStatus)) {
        order.paymentStatus = 'refunded';
        await order.save();
        console.log(`[PaymentsService] Pago reembolsado para la orden ${orderId}`);
        // Here you would trigger real API call to Stripe/MercadoPago to refund
      }
    } catch (error) {
      console.error(`[PaymentsService] Error al reembolsar pago para orden ${orderId}`, error);
    }
  }
}

module.exports = new PaymentsService();
