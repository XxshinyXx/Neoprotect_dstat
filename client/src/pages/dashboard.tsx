import { useState } from 'react';
import { useNetworkData } from '@/hooks/useNetworkData';
import { MetricCard } from '@/components/MetricCard';
import { NetworkChart } from '@/components/NetworkChart';
import { ProtocolChart } from '@/components/ProtocolChart';
import { ConnectionsTable } from '@/components/ConnectionsTable';
import { SystemInfo } from '@/components/SystemInfo';

export default function Dashboard() {
  const { networkStats, isConnected, error, retry } = useNetworkData();
  const [selectedInterface, setSelectedInterface] = useState('');
  const [timeRange, setTimeRange] = useState('1h');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B/s';
    
    const sizes = ['B/s', 'KB/s', 'MB/s', 'GB/s'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };

  const formatTotalBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };

  const formatPackets = (packets: number) => {
    if (packets >= 1000000) {
      return `${(packets / 1000000).toFixed(1)}M pps`;
    } else if (packets >= 1000) {
      return `${(packets / 1000).toFixed(1)}K pps`;
    }
    return `${packets.toFixed(0)} pps`;
  };

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const toggleAutoRefresh = () => {
    setAutoRefresh(!autoRefresh);
  };

  const activeInterface = networkStats?.interfaces.find(iface => iface.isActive) || networkStats?.interfaces[0] || null;

  if (error) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background">
        <div className="bg-card border border-destructive rounded-lg p-6 max-w-md mx-4">
          <div className="flex items-center space-x-3 mb-4">
            <i className="fas fa-exclamation-triangle text-destructive text-xl"></i>
            <h3 className="font-semibold">Connection Error</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4" data-testid="text-error-message">
            {error}
          </p>
          <div className="flex justify-end space-x-3">
            <button 
              className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md text-sm transition-colors"
              onClick={retry}
              data-testid="button-retry"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <i className="fas fa-network-wired text-primary text-xl"></i>
                <h1 className="text-xl font-semibold">Network Monitor</h1>
              </div>
              <div className="hidden md:flex items-center space-x-2 status-indicator">
                <span className="text-sm text-muted-foreground pl-3">Live</span>
                <span className="text-xs text-green-400 font-mono" data-testid="text-connection-status">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Interface Selector */}
              <div className="flex items-center space-x-2">
                <label className="text-sm text-muted-foreground">Interface:</label>
                <select 
                  className="bg-input border border-border rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={selectedInterface}
                  onChange={(e) => setSelectedInterface(e.target.value)}
                  data-testid="select-interface"
                >
                  {networkStats?.interfaces.map(iface => (
                    <option key={iface.name} value={iface.name}>
                      {iface.name} ({iface.ip})
                    </option>
                  )) || <option value="">Loading...</option>}
                </select>
              </div>
              
              {/* Time Range Selector */}
              <div className="flex items-center space-x-2">
                <label className="text-sm text-muted-foreground">Range:</label>
                <select 
                  className="bg-input border border-border rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value)}
                  data-testid="select-time-range"
                >
                  <option value="1h">Last Hour</option>
                  <option value="6h">Last 6 Hours</option>
                  <option value="24h">Last 24 Hours</option>
                </select>
              </div>
              
              {/* Refresh Controls */}
              <div className="flex items-center space-x-2">
                <button 
                  className="p-2 rounded-md bg-secondary hover:bg-secondary/80 transition-colors"
                  onClick={toggleAutoRefresh}
                  data-testid="button-toggle-refresh"
                >
                  <i className={`fas ${autoRefresh ? 'fa-pause text-yellow-400' : 'fa-play text-green-400'} text-sm`}></i>
                </button>
                <button 
                  className="p-2 rounded-md bg-secondary hover:bg-secondary/80 transition-colors"
                  onClick={retry}
                  data-testid="button-manual-refresh"
                >
                  <i className="fas fa-refresh text-sm"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {!networkStats ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center space-x-3">
              <div className="loading-spinner"></div>
              <span className="text-muted-foreground">Loading network data...</span>
            </div>
          </div>
        ) : (
          <>
            {/* Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <MetricCard
                title="Current Rate"
                value={formatBytes(networkStats.currentRate)}
                subtitle="Combined traffic"
                icon={<i className="fas fa-tachometer-alt"></i>}
                iconColor="text-primary"
                change="↑ Live data"
                changeColor="text-green-400"
              />
              
              <MetricCard
                title="Total Transfer"
                value={formatTotalBytes(networkStats.totalTransfer)}
                subtitle="Session total"
                icon={<i className="fas fa-download"></i>}
                iconColor="text-chart-2"
              />
              
              <MetricCard
                title="Active Connections"
                value={networkStats.activeConnections.toString()}
                subtitle={`TCP/UDP connections`}
                icon={<i className="fas fa-plug"></i>}
                iconColor="text-chart-3"
              />
              
              <MetricCard
                title="Packet Rate"
                value={formatPackets(networkStats.packetRate)}
                subtitle={`Avg size: ${networkStats.averagePacketSize.toFixed(0)} bytes`}
                icon={<i className="fas fa-cube"></i>}
                iconColor="text-chart-5"
              />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <NetworkChart 
                trafficHistory={networkStats.trafficHistory}
                isConnected={isConnected}
              />
              
              <ProtocolChart 
                protocolStats={networkStats.protocolStats}
              />
            </div>

            {/* Detailed Stats Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <ConnectionsTable 
                connections={networkStats.topConnections}
                lastUpdate={getCurrentTime()}
              />
              
              <SystemInfo
                activeInterface={activeInterface}
                systemStats={networkStats.systemStats}
                uptime={networkStats.uptime}
                dataPoints={networkStats.dataPoints}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
