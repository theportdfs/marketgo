require('dotenv').config();
const cartsRepository = require('./src/modules/carts/carts.repository');
const { Cart } = require('./src/database/models');

async function test() {
  try {
    const cartId = 3;
    const cart = await Cart.findByPk(cartId);
    if (!cart) throw new Error('Cart not found');
    
    const order = await cartsRepository.checkout(
      cartId,
      { fulfillmentType: 'pickup', notes: 'test' },
      { id: cart.userId, role: 'customer' }
    );
    console.log('Order created:', order.id);
  } catch (error) {
    console.error('Test Error:', error);
  }
}

test();
