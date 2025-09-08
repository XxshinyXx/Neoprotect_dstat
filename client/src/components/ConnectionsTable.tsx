import { Connection } from '@shared/schema';

interface ConnectionsTableProps {
  connections: Connection[];
  lastUpdate: string;
}

export function ConnectionsTable({ connections, lastUpdate }: ConnectionsTableProps) {
  const formatTraffic = (bytes: number) => {
    if (bytes > 1024 * 1024) {
      return `${(bytes / 1024 / 1024).toFixed(1)} MB/s`;
    } else if (bytes > 1024) {
      return `${(bytes / 1024).toFixed(1)} KB/s`;
    }
    return `${bytes.toFixed(0)} B/s`;
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (state: string) => {
    switch (state.toUpperCase()) {
      case 'ESTABLISHED':
        return 'bg-green-500/20 text-green-400';
      case 'LISTEN':
        return 'bg-blue-500/20 text-blue-400';
      case 'TIME_WAIT':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'CLOSE_WAIT':
        return 'bg-orange-500/20 text-orange-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <div className="lg:col-span-2 bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Top Connections</h3>
        <div className="text-sm text-muted-foreground">
          Last updated: <span className="font-mono" data-testid="text-last-update">{lastUpdate}</span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full" data-testid="table-connections">
          <thead className="border-b border-border">
            <tr className="text-left text-sm text-muted-foreground">
              <th className="pb-3">Remote Address</th>
              <th className="pb-3">Protocol</th>
              <th className="pb-3">Port</th>
              <th className="pb-3">Traffic</th>
              <th className="pb-3">Duration</th>
              <th className="pb-3">Status</th>
            </tr>
          </thead>
          <tbody className="text-sm font-mono">
            {connections.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">
                  No active connections found
                </td>
              </tr>
            ) : (
              connections.map((connection, index) => (
                <tr 
                  key={`${connection.remoteAddress}:${connection.remotePort}-${index}`}
                  className="border-b border-border/50 hover:bg-muted/20"
                  data-testid={`row-connection-${index}`}
                >
                  <td className="py-3" data-testid={`text-remote-address-${index}`}>
                    {connection.remoteAddress}:{connection.remotePort}
                  </td>
                  <td className="py-3">{connection.protocol}</td>
                  <td className="py-3">{connection.localPort}</td>
                  <td className="py-3 text-chart-1" data-testid={`text-traffic-${index}`}>
                    {formatTraffic(connection.traffic)}
                  </td>
                  <td className="py-3">{formatDuration(connection.duration)}</td>
                  <td className="py-3">
                    <span className={`px-2 py-1 rounded text-xs ${getStatusColor(connection.state)}`}>
                      {connection.state.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
