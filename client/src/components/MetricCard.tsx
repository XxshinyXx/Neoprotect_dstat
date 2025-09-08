import { ReactNode } from 'react';

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: ReactNode;
  iconColor: string;
  change?: string;
  changeColor?: string;
}

export function MetricCard({ 
  title, 
  value, 
  subtitle, 
  icon, 
  iconColor, 
  change, 
  changeColor = 'text-green-400' 
}: MetricCardProps) {
  return (
    <div className="metric-card bg-card border border-border rounded-lg p-6" data-testid={`metric-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold font-mono" data-testid={`value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
          {change && (
            <p className={`text-xs ${changeColor}`}>{change}</p>
          )}
        </div>
        <div className={`text-3xl ${iconColor}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
