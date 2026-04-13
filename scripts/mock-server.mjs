#!/usr/bin/env node
/**
 * Tiny Socket.IO mock server for AcousticDroneGuard dashboard development.
 *
 * Emits fake `drone_alert` events every few seconds so you can exercise the
 * UI without running the real FastAPI backend.
 *
 * Usage:
 *   npm run mock-server
 *   # then run `npm run dev` in another terminal
 *
 * The dashboard will connect to http://localhost:8000 by default
 * (override with VITE_WS_URL in your .env).
 */
import { Server } from 'socket.io';
import { createServer } from 'node:http';

const PORT = Number(process.env.PORT ?? 8000);

const httpServer = createServer((_req, res) => {
  res.writeHead(200, { 'content-type': 'text/plain' });
  res.end('AcousticDroneGuard mock server - connect via Socket.IO\n');
});

const io = new Server(httpServer, {
  cors: { origin: '*' },
});

const SENSORS = [
  { id: 'sensor-01', lat: -34.9011, lng: -56.1645 },
  { id: 'sensor-02', lat: -34.9035, lng: -56.1595 },
  { id: 'sensor-03', lat: -34.9065, lng: -56.1665 },
];

const MESSAGES = [
  'Drone detectado - armonicos de motor',
  'Detection above confidence threshold',
  'Acoustic signature matches quadcopter',
  'High-frequency buzz detected',
];

function randomAlert() {
  const sensor = SENSORS[Math.floor(Math.random() * SENSORS.length)];
  return {
    type: 'drone_alert',
    sensor_id: sensor.id,
    timestamp: new Date().toISOString(),
    latitude: sensor.lat + (Math.random() - 0.5) * 0.003,
    longitude: sensor.lng + (Math.random() - 0.5) * 0.003,
    confidence: Math.round((0.55 + Math.random() * 0.45) * 100) / 100,
    frequency_peak: Math.round(180 + Math.random() * 240),
    message: MESSAGES[Math.floor(Math.random() * MESSAGES.length)],
  };
}

io.on('connection', (socket) => {
  console.log(`[mock] client connected: ${socket.id}`);
  socket.on('disconnect', () => {
    console.log(`[mock] client disconnected: ${socket.id}`);
  });
});

setInterval(() => {
  const alert = randomAlert();
  console.log(`[mock] emit drone_alert ${alert.sensor_id} conf=${alert.confidence}`);
  io.emit('drone_alert', alert);
}, 4000);

httpServer.listen(PORT, () => {
  console.log(`[mock] AcousticDroneGuard mock server listening on :${PORT}`);
});
