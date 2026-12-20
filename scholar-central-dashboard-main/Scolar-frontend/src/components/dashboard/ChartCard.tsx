
import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

type ChartCardProps = {
  title: string;
  chartType: 'pie' | 'bar';
  data: Record<string, any>[];
  className?: string;
};

const COLORS = ['#0EA5E9', '#34D399', '#F87171', '#A78BFA', '#FCD34D'];

const ChartCard: React.FC<ChartCardProps> = ({ 
  title, 
  chartType,
  data,
  className = "" 
}) => {
  const renderChart = () => {
    if (chartType === 'pie') {
      return (
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={60}
              fill="#8884d8"
              dataKey="value"
              nameKey="name"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      );
    }

    if (chartType === 'bar') {
      return (
        <ResponsiveContainer width="100%" height={180}>
          <BarChart
            data={data}
            margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
          >
            <XAxis dataKey="name" tickFormatter={(value) => value.substring(0, 3)} fontSize={12} />
            <YAxis fontSize={12} />
            <Tooltip />
            <Bar dataKey="value" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );
    }

    return null;
  };

  return (
    <div className={`dashboard-card ${className}`}>
      <h3 className="stat-label mb-3">{title}</h3>
      {renderChart()}

      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            ></div>
            <span className="text-xs font-medium text-gray-700">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChartCard;
