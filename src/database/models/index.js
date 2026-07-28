const User = require('./User');
const Product = require('./Product');
const Store = require('./Store');
const Coupon = require('./Coupon');
const Company = require('./Company');

const Cart = require('./Cart');
const CartItem = require('./CartItem');
const Order = require('./Order');
const Banner = require('./Banner');
const OrderItem = require('./OrderItem');
const Review = require('./Review');
const StoreProduct = require('./StoreProduct');
const ProductBatch = require('./ProductBatch');
const StoreBundle = require('./StoreBundle');
const StoreBundleItem = require('./StoreBundleItem');
const StoreGlobalBundleParticipation = require('./StoreGlobalBundleParticipation');
const Notification = require('./Notification');
const OrderMessage = require('./OrderMessage');
const Invoice = require('./Invoice');
const CustomerLoyalty = require('./CustomerLoyalty');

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

User.hasMany(Coupon, { foreignKey: 'user_id', as: 'personalCoupons' });
Coupon.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Coupon.hasMany(Cart, { foreignKey: 'coupon_id', as: 'carts' });
Cart.belongsTo(Coupon, { foreignKey: 'coupon_id', as: 'coupon' });

Store.hasMany(Review, { foreignKey: 'store_id', as: 'reviews' });
Review.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

Store.hasMany(Order, { foreignKey: 'store_id', as: 'orders' });
Order.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

Store.hasMany(StoreProduct, { foreignKey: 'store_id', as: 'storeProducts' });
StoreProduct.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

Product.belongsTo(Store, { foreignKey: 'store_id', as: 'creatorStore' });
Store.hasMany(Product, { foreignKey: 'store_id', as: 'customProducts' });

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

Order.hasMany(OrderMessage, { foreignKey: 'order_id', as: 'messages' });
OrderMessage.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

Order.hasOne(Invoice, { foreignKey: 'order_id', as: 'invoice' });
Invoice.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

Store.hasMany(Notification, { foreignKey: 'store_id', as: 'notifications' });
Notification.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Order.belongsTo(Cart, { foreignKey: 'cart_id', as: 'cart' });
Cart.hasOne(Order, { foreignKey: 'cart_id', as: 'order' });

Cart.hasMany(CartItem, { foreignKey: 'cart_id', as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: 'cart_id', as: 'cart' });

Review.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });
Order.hasMany(Review, { foreignKey: 'order_id', as: 'reviews' });

Store.hasMany(StoreBundle, { foreignKey: 'store_id', as: 'bundles' });
StoreBundle.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

StoreBundle.hasMany(StoreBundleItem, { foreignKey: 'bundle_id', as: 'items' });
StoreBundleItem.belongsTo(StoreBundle, { foreignKey: 'bundle_id', as: 'bundle' });

StoreBundleItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });
Product.hasMany(StoreBundleItem, { foreignKey: 'product_id', as: 'bundleItems' });

Store.hasMany(StoreGlobalBundleParticipation, { foreignKey: 'store_id', as: 'globalBundleParticipations' });
StoreGlobalBundleParticipation.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

StoreBundle.hasMany(StoreGlobalBundleParticipation, { foreignKey: 'bundle_id', as: 'participations' });
StoreGlobalBundleParticipation.belongsTo(StoreBundle, { foreignKey: 'bundle_id', as: 'bundle' });

User.hasMany(CustomerLoyalty, { foreignKey: 'user_id', as: 'loyalties' });
CustomerLoyalty.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Store.hasMany(CustomerLoyalty, { foreignKey: 'store_id', as: 'loyalties' });
CustomerLoyalty.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });

// --- COMPANY ASSOCIATIONS ---
Company.hasMany(Store, { foreignKey: 'company_id', as: 'branches' });
Store.belongsTo(Company, { foreignKey: 'company_id', as: 'company' });

Company.belongsTo(User, { foreignKey: 'owner_user_id', as: 'owner' });
User.hasMany(Company, { foreignKey: 'owner_user_id', as: 'ownedCompanies' });

Company.hasMany(User, { foreignKey: 'company_id', as: 'staff' });
User.belongsTo(Company, { foreignKey: 'company_id', as: 'company' });

Order.belongsTo(User, { foreignKey: 'cashier_id', as: 'cashier' });
User.hasMany(Order, { foreignKey: 'cashier_id', as: 'cashierOrders' });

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
  ProductBatch,
  Banner,
  StoreBundle,
  StoreBundleItem,
  StoreGlobalBundleParticipation,
  Notification,
  OrderMessage,
  Invoice,
  CustomerLoyalty,
  Company
};
