
import React from 'react';
import { Icon } from 'lucide-react';

type StatCardProps = {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: {
    value: string;
    positive: boolean;
  };
  className?: string;
};

const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  icon,
  trend,
  className = "" 
}) => {
  return (
    <div className={`dashboard-card ${className}`}>
      <div className="flex justify-between items-start">
        <div>
          <h3 className="stat-label mb-1">{title}</h3>
          <p className="stat-value">{value}</p>
          
          {trend && (
            <div className={`text-xs mt-2 ${trend.positive ? 'trend-up' : 'trend-down'}`}>
              {trend.positive ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                  <polyline points="18 15 12 9 6 15"></polyline>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              )}
              <span>{trend.value} from last month</span>
            </div>
          )}
        </div>
        
        <div className="rounded-full p-2 bg-primary-50 text-primary-500">
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
