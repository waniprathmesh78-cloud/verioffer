/**
 * @file RoleSalaryRangesChart.jsx
 * @description Recharts visualization of salary distribution ranges across popular roles.
 */

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const ROLE_SALARY_DATA = [
  { role: 'Backend Intern', minLpa: 6, medianLpa: 12, maxLpa: 18 },
  { role: 'Product Analyst', minLpa: 14, medianLpa: 20, maxLpa: 26 },
  { role: 'SDE-1 (Junior)', minLpa: 18, medianLpa: 28, maxLpa: 38 },
  { role: 'ML Engineer', minLpa: 24, medianLpa: 36, maxLpa: 48 },
];

function RoleTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900 text-white p-3 rounded-xl text-xs shadow-xl space-y-1 border border-slate-700">
        <div className="font-bold text-sm text-teal-400">{label}</div>
        <div className="text-slate-200">
          Range: <span className="font-mono text-white">₹{data.minLpa}L – ₹{data.maxLpa} LPA</span>
        </div>
        <div className="text-slate-300">
          Median Verified CTC: <span className="font-mono font-bold text-emerald-400">₹{data.medianLpa} LPA</span>
        </div>
      </div>
    );
  }
  return null;
}

export function RoleSalaryRangesChart() {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900">
          Verified Compensation Ranges by Role Benchmark
        </h3>
        <p className="text-xs text-slate-500">
          Min, Median, and Max compensation bands across tech roles from cryptographic registry data.
        </p>
      </div>

      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={ROLE_SALARY_DATA}
            margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="role"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: '#64748b' }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: '#64748b' }}
              tickFormatter={(v) => `₹${v}L`}
            />
            <Tooltip content={<RoleTooltip />} />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ fontSize: '11px', paddingBottom: '10px' }}
            />
            <Bar dataKey="minLpa" name="Minimum Band" fill="#94a3b8" radius={[4, 4, 0, 0]} />
            <Bar dataKey="medianLpa" name="Median Compensation" fill="#059669" radius={[6, 6, 0, 0]} />
            <Bar dataKey="maxLpa" name="Upper 95th Percentile" fill="#0284c7" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
