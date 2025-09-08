import { NetworkInterface, SystemStats } from '@shared/schema';

interface SystemInfoProps {
  activeInterface: NetworkInterface | null;
  systemStats: SystemStats;
  uptime: number;
  dataPoints: number;
}

export function SystemInfo({ activeInterface, systemStats, uptime, dataPoints }: SystemInfoProps) {
  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4">System Information</h3>
      
      {/* Network Interface Details */}
      <div className="space-y-4">
        <div className="border-b border-border pb-4">
          <h4 className="font-semibold text-sm mb-2">Active Interface</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name:</span>
              <span className="font-mono" data-testid="text-interface-name">
                {activeInterface?.name || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">IP:</span>
              <span className="font-mono" data-testid="text-interface-ip">
                {activeInterface?.ip || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">MAC:</span>
              <span className="font-mono text-xs" data-testid="text-interface-mac">
                {activeInterface?.mac || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Speed:</span>
              <span className="font-mono" data-testid="text-interface-speed">
                {activeInterface?.speed || 'Unknown'}
              </span>
            </div>
          </div>
        </div>
        
        {/* System Load */}
        <div className="border-b border-border pb-4">
          <h4 className="font-semibold text-sm mb-2">System Load</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">CPU:</span>
              <span className="font-mono" data-testid="text-cpu-usage">
                {systemStats.cpu.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Memory:</span>
              <span className="font-mono" data-testid="text-memory-usage">
                {systemStats.memory.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Network:</span>
              <span className="font-mono" data-testid="text-network-usage">
                {systemStats.network.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
        
        {/* Monitoring Status */}
        <div>
          <h4 className="font-semibold text-sm mb-2">Monitoring</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Status:</span>
              <span className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-green-400" data-testid="text-monitoring-status">Active</span>
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Uptime:</span>
              <span className="font-mono text-xs" data-testid="text-uptime">
                {formatUptime(uptime)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Data Points:</span>
              <span className="font-mono" data-testid="text-data-points">
                {formatNumber(dataPoints)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
