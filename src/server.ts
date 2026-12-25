import http from 'node:http';
import os from 'node:os';
import { handleRequest } from './app.ts';
import { Database } from './db/database.ts';

const PORT = parseInt(process.env.PORT || '3000', 10);

// Initialize Database on startup
Database.get();

function getLocalIPv4Addresses(): string[] {
  const nets = os.networkInterfaces();
  const ips: string[] = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

const server = http.createServer(handleRequest);

server.listen(PORT, '0.0.0.0', () => {
  const lanIps = getLocalIPv4Addresses();
  const primaryIp = lanIps[0] || '127.0.0.1';
  console.log(`=======================================================`);
  console.log(`  LIFE-LINK — Emergency Vehicle QR Safety Platform`);
  console.log(`  Local URL:   http://localhost:${PORT}`);
  lanIps.forEach(ip => {
    console.log(`  Network URL: http://${ip}:${PORT}`);
  });
  console.log(`=======================================================`);
  console.log(`  * Public Landing Page:   http://${primaryIp}:${PORT}/`);
  console.log(`  * Public Emergency Scan: http://${primaryIp}:${PORT}/emergency/LL-DEMO-MH02-SAFE`);
  console.log(`  * Staff Member Portal:   http://${primaryIp}:${PORT}/staff`);
  console.log(`  * Superadmin Panel:      http://${primaryIp}:${PORT}/admin`);
  console.log(`  * Register Customer:     http://${primaryIp}:${PORT}/customer/new`);
  console.log(`  * Staff Demo Login:      9876543211 / staff123`);
  console.log(`  * Admin Demo Login:      9999999999 / admin123`);
  console.log(`=======================================================`);
});
