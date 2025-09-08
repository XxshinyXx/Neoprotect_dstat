import { useNetworkData } from '@/hooks/useNetworkData';
import { NetworkChart } from '@/components/NetworkChart';

export default function Dashboard() {
  const { networkStats, isConnected, error, retry } = useNetworkData();

  if (error) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-background">
        <div className="bg-card border border-destructive rounded-lg p-6 max-w-md mx-4">
          <div className="flex items-center space-x-3 mb-4">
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
    <div className="min-h-screen bg-background text-foreground p-8">
      {/* VPS Title */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-primary font-mono">171.22.18.15-NEOPROTECT</h1>
        <div className="flex items-center justify-center space-x-2 mt-2">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`}></div>
          <span className="text-sm text-muted-foreground">
            {isConnected ? 'Live Traffic Monitor' : 'Disconnected'}
          </span>
        </div>
      </div>

      {/* Main Chart */}
      {!networkStats ? (
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-3">
            <div className="loading-spinner"></div>
            <span className="text-muted-foreground">Loading network data...</span>
          </div>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto">
          <NetworkChart 
            trafficHistory={networkStats.trafficHistory}
            isConnected={isConnected}
          />
        </div>
      )}
    </div>
  );
}
