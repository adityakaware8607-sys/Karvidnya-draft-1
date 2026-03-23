import express from 'express';
import { createServer as createViteServer } from 'vite';
import { Server } from 'socket.io';
import http from 'http';
import mqtt from 'mqtt';
import path from 'path';

const PORT = 3000;

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: '*',
    },
  });

  // API routes FIRST
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // MQTT Client Setup
  const mqttClient = mqtt.connect('wss://broker.emqx.io:8084/mqtt', {
    reconnectPeriod: 5000,
  });
  
  mqttClient.on('connect', () => {
    console.log('Connected to MQTT broker');
  });

  mqttClient.on('error', (err) => {
    console.error('MQTT connection error:', err.message);
  });

  mqttClient.on('offline', () => {
    console.log('MQTT client is offline');
  });

  mqttClient.on('reconnect', () => {
    console.log('MQTT client reconnecting...');
  });

  // State
  let isSimMode = false;
  let isManualOverride = false;
  let activeNodes = 1;
  let isEmergencyStop = false;

  const joints = {
    base: 0,
    shoulder: 0,
    elbow: 0,
    wristPitch: 0,
    wristRoll: 0,
    gripper: 0,
  };

  // Simulation Logic
  let simTime = 0;
  setInterval(() => {
    if (isEmergencyStop) return;

    if (isSimMode && !isManualOverride) {
      simTime += 0.05;
      joints.base = Math.sin(simTime) * 90 + 90;
      joints.shoulder = Math.sin(simTime * 0.8) * 45 + 90;
      joints.elbow = Math.cos(simTime * 1.2) * 45 + 90;
      joints.wristPitch = Math.sin(simTime * 1.5) * 45 + 90;
      joints.wristRoll = Math.cos(simTime * 0.5) * 90 + 90;
      joints.gripper = Math.abs(Math.sin(simTime * 2)) * 100;

      broadcastState();
      publishMqtt();
    }
  }, 50);

  function broadcastState() {
    io.emit('state', {
      joints,
      isSimMode,
      isManualOverride,
      activeNodes,
      isEmergencyStop,
    });
  }

  function publishMqtt() {
    if (mqttClient.connected) {
      mqttClient.publish('robot/arm/command', JSON.stringify(joints));
    }
  }

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    
    // Send initial state
    socket.emit('state', {
      joints,
      isSimMode,
      isManualOverride,
      activeNodes,
      isEmergencyStop,
    });

    socket.on('setManualOverride', (value) => {
      isManualOverride = value;
      io.emit('log', `Manual Override ${value ? 'Activated' : 'Deactivated'}`);
      broadcastState();
    });

    socket.on('setSimMode', (value) => {
      isSimMode = value;
      io.emit('log', `Simulation Mode ${value ? 'Activated' : 'Deactivated'}`);
      broadcastState();
    });

    socket.on('setEmergencyStop', (value) => {
      isEmergencyStop = value;
      io.emit('log', `Emergency Stop ${value ? 'ENGAGED' : 'DISENGAGED'}`);
      broadcastState();
    });

    socket.on('setActiveNodes', (value) => {
      activeNodes = Math.max(1, Math.min(10, value));
      io.emit('log', `Swarm size updated to ${activeNodes}`);
      broadcastState();
    });

    socket.on('updateJoints', (newJoints) => {
      if (isManualOverride && !isEmergencyStop) {
        Object.assign(joints, newJoints);
        broadcastState();
        publishMqtt();
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
