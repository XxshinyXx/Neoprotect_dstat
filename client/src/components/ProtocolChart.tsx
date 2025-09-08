import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import { ProtocolStats } from '@shared/schema';

Chart.register(...registerables);

interface ProtocolChartProps {
  protocolStats: ProtocolStats;
}

export function ProtocolChart({ protocolStats }: ProtocolChartProps) {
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

    chartInstance.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['TCP', 'UDP', 'ICMP'],
        datasets: [{
          data: [protocolStats.tcp, protocolStats.udp, protocolStats.icmp],
          backgroundColor: [
            'hsl(217 91% 60%)',
            'hsl(142 76% 36%)',
            'hsl(47 96% 53%)'
          ],
          borderWidth: 2,
          borderColor: 'hsl(222 84% 5%)'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'hsl(222 84% 5%)',
            titleColor: 'hsl(210 40% 98%)',
            bodyColor: 'hsl(210 40% 98%)',
            borderColor: 'hsl(217 32% 17%)',
            borderWidth: 1,
            callbacks: {
              label: function(context) {
                return `${context.label}: ${context.parsed.toFixed(1)}%`;
              }
            }
          }
        },
        cutout: '60%'
      }
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [protocolStats]);

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Protocol Distribution</h3>
        <button 
          className="text-primary hover:text-primary/80 text-sm" 
          data-testid="button-refresh-protocol"
        >
          <i className="fas fa-refresh"></i>
        </button>
      </div>
      <div className="chart-container">
        <canvas ref={chartRef} data-testid="protocol-chart"></canvas>
      </div>
      <div className="grid grid-cols-3 gap-4 mt-4 text-sm text-center">
        <div>
          <div className="font-bold font-mono text-chart-1" data-testid="text-tcp-percentage">
            {protocolStats.tcp.toFixed(1)}%
          </div>
          <div className="text-muted-foreground">TCP</div>
        </div>
        <div>
          <div className="font-bold font-mono text-chart-2" data-testid="text-udp-percentage">
            {protocolStats.udp.toFixed(1)}%
          </div>
          <div className="text-muted-foreground">UDP</div>
        </div>
        <div>
          <div className="font-bold font-mono text-chart-3" data-testid="text-icmp-percentage">
            {protocolStats.icmp.toFixed(1)}%
          </div>
          <div className="text-muted-foreground">ICMP</div>
        </div>
      </div>
    </div>
  );
}
