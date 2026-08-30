import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const CaseVolumeChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>No volume data available</div>;
  }

  return (
    <div style={{ width: '100%', height: 220 }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="caseVolumeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2fd4e8" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#3d7bf5" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="label" 
            stroke="#64748b" 
            tick={{ fill: '#94a3b8', fontSize: 12 }} 
            tickLine={false}
            axisLine={{ stroke: '#1c2740' }}
          />
          <YAxis 
            stroke="#64748b" 
            tick={{ fill: '#94a3b8', fontSize: 12 }} 
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#0e1526', 
              borderColor: '#1c2740', 
              borderRadius: '10px',
              color: '#f8fafc',
              fontSize: '13px',
              boxShadow: '0 8px 20px rgba(0,0,0,0.5)'
            }}
            formatter={(value) => [`${value} Patients`, 'Volume']}
            labelFormatter={(label) => `Day: ${label}`}
          />
          <Area 
            type="monotone" 
            dataKey="count" 
            stroke="#2fd4e8" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#caseVolumeGradient)" 
            dot={{ r: 4, fill: '#2fd4e8', strokeWidth: 2, stroke: '#0e1526' }}
            activeDot={{ r: 6, fill: '#3d7bf5', stroke: '#2fd4e8', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
