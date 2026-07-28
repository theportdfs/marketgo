process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'; // Bypass local SSL issues with AWS Cognito

const http = require('http');
const app = require('./app');
const environments = require('./config/environments');
const socketService = require('./shared/services/socket.service');
const { startInventoryAlertsJob } = require('./jobs/inventoryAlerts.job');

const server = http.createServer(app);

// Ensure new columns exist in SQLite
const { sequelize } = require('./config/database');
sequelize.query('ALTER TABLE orders ADD COLUMN adjustment_data TEXT;').catch(() => {});
sequelize.query("ALTER TABLE orders ADD COLUMN adjustment_status TEXT DEFAULT 'none';").catch(() => {});
sequelize.query('ALTER TABLE orders ADD COLUMN payment_voucher_url TEXT;').catch(() => {});
sequelize.query('ALTER TABLE stores ADD COLUMN bank_info TEXT;').catch(() => {});
sequelize.query('ALTER TABLE stores ADD COLUMN payment_qr_url TEXT;').catch(() => {});

// Initialize WebSockets
socketService.init(server);

// Start Cron Jobs
startInventoryAlertsJob();

server.listen(environments.port, () => {
  console.log(`Server running on port ${environments.port}`);
});
