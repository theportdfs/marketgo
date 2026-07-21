process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'; // Bypass local SSL issues with AWS Cognito

const http = require('http');
const app = require('./app');
const environments = require('./config/environments');
const socketService = require('./shared/services/socket.service');
const { startInventoryAlertsJob } = require('./jobs/inventoryAlerts.job');

const server = http.createServer(app);

// Initialize WebSockets
socketService.init(server);

// Start Cron Jobs
startInventoryAlertsJob();

server.listen(environments.port, () => {
  console.log(`Server running on port ${environments.port}`);
});
