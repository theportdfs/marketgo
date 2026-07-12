const User = require('./User');
const Product = require('./Product');
const Store = require('./Store');
const Coupon = require('./Coupon');
const Cart = require('./Cart');
const CartItem = require('./CartItem');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Review = require('./Review');
const StoreProduct = require('./StoreProduct');
const ProductBatch = require('./ProductBatch');

User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Cart, { foreignKey: 'user_id', as: 'carts' });
Cart.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Review, { foreignKey: 'user_id', as: 'reviews' });
Review.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasOne(Store, { foreignKey: 'merchant_id', as: 'store' });
Store.belongsTo(User, { foreignKey: 'merchant_id', as: 'merchant' });

Store.hasMany(Cart, { foreignKey: 'store_id', as: 'carts' });
Cart.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

Store.hasMany(Coupon, { foreignKey: 'store_id', as: 'coupons' });
Coupon.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

Coupon.hasMany(Cart, { foreignKey: 'coupon_id', as: 'carts' });
Cart.belongsTo(Coupon, { foreignKey: 'coupon_id', as: 'coupon' });

Store.hasMany(Review, { foreignKey: 'store_id', as: 'reviews' });
Review.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

Store.hasMany(Order, { foreignKey: 'store_id', as: 'orders' });
Order.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

Store.hasMany(StoreProduct, { foreignKey: 'store_id', as: 'storeProducts' });
StoreProduct.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

Product.hasMany(StoreProduct, { foreignKey: 'product_id', as: 'storeProducts' });
StoreProduct.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

StoreProduct.hasMany(ProductBatch, { foreignKey: 'store_product_id', as: 'batches' });
ProductBatch.belongsTo(StoreProduct, { foreignKey: 'store_product_id', as: 'storeProduct' });

Product.hasMany(Coupon, { foreignKey: 'product_id', as: 'coupons' });
Coupon.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Product.hasMany(CartItem, { foreignKey: 'product_id', as: 'cartItems' });
CartItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Product.hasMany(Review, { foreignKey: 'product_id', as: 'reviews' });
Review.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

Product.hasMany(OrderItem, { foreignKey: 'product_id', as: 'orderItems' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

Order.belongsTo(Coupon, { foreignKey: 'coupon_id', as: 'coupon' });
Coupon.hasMany(Order, { foreignKey: 'coupon_id', as: 'orders' });

Order.belongsTo(Cart, { foreignKey: 'cart_id', as: 'cart' });
Cart.hasOne(Order, { foreignKey: 'cart_id', as: 'order' });

Cart.hasMany(CartItem, { foreignKey: 'cart_id', as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: 'cart_id', as: 'cart' });

Review.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
Order.hasMany(Review, { foreignKey: 'order_id', as: 'reviews' });

module.exports = {
  User,
  Product,
  Store,
  Coupon,
  Cart,
  CartItem,
  Order,
  OrderItem,
  Review,
  StoreProduct,
  ProductBatch
};
