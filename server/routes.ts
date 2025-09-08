import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { NetworkMonitor } from "./services/networkMonitor";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // SSH configuration for VPS connection
  const sshConfig = {
    host: process.env.VPS_HOST || '171.22.18.15',
    port: parseInt(process.env.VPS_PORT || '22'),
    username: process.env.VPS_USERNAME || 'root',
    password: process.env.VPS_PASSWORD,
    privateKey: process.env.VPS_PRIVATE_KEY ? Buffer.from(process.env.VPS_PRIVATE_KEY, 'utf8') : undefined
  };

  const networkMonitor = new NetworkMonitor(sshConfig);
  
  // WebSocket server for real-time data
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store connected clients
  const clients = new Set<WebSocket>();
  
  wss.on('connection', (ws) => {
    console.log('Client connected to network monitor');
    clients.add(ws);
    
    ws.on('close', () => {
      console.log('Client disconnected from network monitor');
      clients.delete(ws);
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
    
    // Send initial data
    networkMonitor.collectNetworkStats().then(stats => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'networkStats', data: stats }));
      }
    }).catch(error => {
      console.error('Error collecting initial network stats:', error);
    });
  });
  
  // Broadcast network stats every second
  const broadcastInterval = setInterval(async () => {
    if (clients.size > 0) {
      try {
        const stats = await networkMonitor.collectNetworkStats();
        const message = JSON.stringify({ type: 'networkStats', data: stats });
        
        // Broadcast to all connected clients
        for (const client of clients) {
          if (client.readyState === WebSocket.OPEN) {
            client.send(message);
          } else {
            clients.delete(client);
          }
        }
      } catch (error) {
        console.error('Error broadcasting network stats:', error);
      }
    }
  }, 1000);
  
  // API endpoint for initial data fetch
  app.get('/api/network-stats', async (req, res) => {
    try {
      const stats = await networkMonitor.collectNetworkStats();
      res.json(stats);
    } catch (error) {
      console.error('Error fetching network stats:', error);
      res.status(500).json({ error: 'Failed to fetch network statistics' });
    }
  });
  
  // API endpoint for network interfaces
  app.get('/api/network-interfaces', async (req, res) => {
    try {
      const interfaces = await networkMonitor.getNetworkInterfaces();
      res.json(interfaces);
    } catch (error) {
      console.error('Error fetching network interfaces:', error);
      res.status(500).json({ error: 'Failed to fetch network interfaces' });
    }
  });
  
  // Cleanup on server close
  httpServer.on('close', () => {
    clearInterval(broadcastInterval);
    wss.close();
  });

  return httpServer;
}
