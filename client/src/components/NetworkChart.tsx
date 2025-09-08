import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import { TrafficData } from '@shared/schema';

Chart.register(...registerables);

interface NetworkChartProps {
  trafficHistory: TrafficData[];
  isConnected: boolean;
}

export function NetworkChart({ trafficHistory, isConnected }: NetworkChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // Prepare data
    const labels = trafficHistory.map(data => 
      new Date(data.timestamp).toLocaleTimeString('en-US', { 
        hour12: false, 
        minute: '2-digit', 
        second: '2-digit' 
      })
    );

    const incomingData = trafficHistory.map(data => data.incoming / 1024 / 1024); // Convert to MB/s
    const outgoingData = trafficHistory.map(data => data.outgoing / 1024 / 1024); // Convert to MB/s

    chartInstance.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Incoming',
            data: incomingData,
            borderColor: 'hsl(217 91% 60%)',
            backgroundColor: 'hsla(217 91% 60% / 0.1)',
            tension: 0.4,
            fill: true,
            pointRadius: 0,
            pointHoverRadius: 4,
          },
          {
            label: 'Outgoing',
            data: outgoingData,
            borderColor: 'hsl(142 76% 36%)',
            backgroundColor: 'hsla(142 76% 36% / 0.1)',
            tension: 0.4,
            fill: true,
            pointRadius: 0,
            pointHoverRadius: 4,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: 'hsl(222 84% 5%)',
            titleColor: 'hsl(210 40% 98%)',
            bodyColor: 'hsl(210 40% 98%)',
            borderColor: 'hsl(217 32% 17%)',
            borderWidth: 1,
          }
        },
        scales: {
          x: {
            grid: {
              color: 'hsl(217 32% 17%)'
            },
            ticks: {
              color: 'hsl(215 20% 65%)',
              maxTicksLimit: 10
            }
          },
          y: {
            grid: {
              color: 'hsl(217 32% 17%)'
            },
            ticks: {
              color: 'hsl(215 20% 65%)',
              callback: function(value) {
                return Number(value).toFixed(1) + ' MB/s';
              }
            },
            beginAtZero: true
          }
        },
        animation: {
          duration: 0 // Disable animations for real-time data
        },
        interaction: {
          intersect: false,
          mode: 'index'
        }
      }
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [trafficHistory]);

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Real-time Traffic</h3>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <div className={`loading-spinner ${isConnected ? '' : 'opacity-50'}`}></div>
          <span data-testid="connection-status">
            {isConnected ? 'Live updating' : 'Connecting...'}
          </span>
        </div>
      </div>
      <div className="chart-container">
        <canvas ref={chartRef} data-testid="traffic-chart"></canvas>
      </div>
      <div className="flex justify-center space-x-6 mt-4 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-chart-1 rounded-full"></div>
          <span>Incoming</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-chart-2 rounded-full"></div>
          <span>Outgoing</span>
        </div>
      </div>
    </div>
  );
}
