const http = require('http');
const app = require('./app');
const environments = require('./config/environments');
const socketService = require('./shared/services/socket.service');

const server = http.createServer(app);

// Initialize WebSockets
socketService.init(server);

server.listen(environments.port, () => {
  console.log(`Server running on port ${environments.port}`);
});
