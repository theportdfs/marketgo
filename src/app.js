require('dotenv').config();
const express = require('express');
const cors = require('cors');
const environments = require('./config/environments');
const { errorHandler } = require('./shared/middlewares/errorHandler');

const authRoutes = require('./modules/auth/auth.routes');
const catalogRoutes = require('./modules/catalog/catalog.routes');
const cartsRoutes = require('./modules/carts/carts.routes');
const couponsRoutes = require('./modules/coupons/coupons.routes');
const storesRoutes = require('./modules/stores/stores.routes');
const reviewsRoutes = require('./modules/reviews/reviews.routes');
const ordersRoutes = require('./modules/orders/orders.routes');
const webhooksRoutes = require('./modules/webhooks/webhooks.routes');
const bannersRoutes = require('./modules/banners/banners.routes');
const bundlesRoutes = require('./modules/bundles/bundles.routes');
const uploadsRoutes = require('./modules/uploads/uploads.routes');
const invoicesRoutes = require('./modules/invoices/invoices.routes');
const companiesRoutes = require('./modules/companies/companies.routes');

const app = express();

app.use(cors({ origin: environments.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', env: environments.env });
});

app.use('/api/auth', authRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/carts', cartsRoutes);
app.use('/api/coupons', couponsRoutes);
app.use('/api/stores', storesRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/webhooks', webhooksRoutes);
app.use('/api/banners', bannersRoutes);
app.use('/api/bundles', bundlesRoutes);
app.use('/api/uploads', uploadsRoutes);
app.use('/api/invoices', invoicesRoutes);
app.use('/api/companies', companiesRoutes);

app.use(errorHandler);

module.exports = app;
