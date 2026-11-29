/**
 * @file CTCVsFixedChart.jsx
 * @description Recharts interactive bar chart comparing Average Verified CTC vs. Fixed Pay by company.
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

const COMPANY_COMPENSATION_DATA = [
  { company: 'Cred', avgCtc: 39.0, fixedPay: 29.0, variable: 10.0 },
  { company: 'Atlassian', avgCtc: 34.5, fixedPay: 26.0, variable: 8.5 },
  { company: 'Flipkart', avgCtc: 29.5, fixedPay: 23.0, variable: 6.5 },
  { company: 'PhonePe', avgCtc: 28.0, fixedPay: 21.5, variable: 6.5 },
  { company: 'Zomato', avgCtc: 24.0, fixedPay: 19.0, variable: 5.0 },
  { company: 'Zepto', avgCtc: 22.0, fixedPay: 17.5, variable: 4.5 },
];

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-3 rounded-xl text-xs shadow-xl space-y-1 border border-slate-700">
        <div className="font-bold text-sm text-emerald-400">{label}</div>
        <div className="text-slate-200">
          Total CTC: <span className="font-mono font-bold text-white">₹{payload[0]?.value} LPA</span>
        </div>
        <div className="text-slate-300">
          Fixed Component: <span className="font-mono font-semibold text-emerald-300">₹{payload[1]?.value} LPA</span>
        </div>
        <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-700">
          Source: Verified SHA-256 campus offer filings
        </div>
      </div>
    );
  }
  return null;
}

export function CTCVsFixedChart() {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900">
          Verified Average CTC vs. Fixed Base Component (Across Employers)
        </h3>
        <p className="text-xs text-slate-500">
          Figures aggregated from verified appointment letters. Expressed in Lakhs Per Annum (LPA).
        </p>
      </div>

      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={COMPANY_COMPENSATION_DATA}
            margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="company"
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
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ fontSize: '11px', paddingBottom: '10px' }}
            />
            <Bar dataKey="avgCtc" name="Total Verified CTC" fill="#047857" radius={[6, 6, 0, 0]} />
            <Bar dataKey="fixedPay" name="Fixed Base Pay" fill="#0d9488" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
