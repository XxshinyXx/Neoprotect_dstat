import { useState, useEffect, useCallback } from 'react';
import { NetworkStats } from '@shared/schema';

export function useNetworkData() {
  const [networkStats, setNetworkStats] = useState<NetworkStats | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [socket, setSocket] = useState<WebSocket | null>(null);

  const connect = useCallback(() => {
    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('Connected to network monitor WebSocket');
        setIsConnected(true);
        setError(null);
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'networkStats') {
            setNetworkStats(message.data);
          }
        } catch (err) {
          console.error('Error parsing WebSocket message:', err);
        }
      };

      ws.onclose = () => {
        console.log('Disconnected from network monitor WebSocket');
        setIsConnected(false);
        // Attempt to reconnect after 3 seconds
        setTimeout(connect, 3000);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError('Connection error occurred');
        setIsConnected(false);
      };

      setSocket(ws);
    } catch (err) {
      console.error('Failed to connect to WebSocket:', err);
      setError('Failed to connect to monitoring service');
    }
  }, []);

  useEffect(() => {
    connect();

    return () => {
      if (socket) {
        socket.close();
      }
    };
  }, [connect]);

  const retry = useCallback(() => {
    if (socket) {
      socket.close();
    }
    setError(null);
    connect();
  }, [socket, connect]);

  return {
    networkStats,
    isConnected,
    error,
    retry
  };
}
