"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ChartPoint = {
  day: string;
  connections: number;
  replies: number;
  interested: number;
  meetings: number;
};

export function StatusChart({ data }: { data: ChartPoint[] }) {
  return (
    <div className="h-[30rem] rounded-xl border bg-[var(--card)] p-5">
      <p className="mb-4 text-sm font-semibold text-[var(--muted)]">Pipeline Trends</p>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <CartesianGrid stroke="#e5e7eb" vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Area type="monotone" dataKey="connections" stroke="#4f46e5" fill="#4f46e522" strokeWidth={2} />
          <Area type="monotone" dataKey="replies" stroke="#ec4899" fill="#ec489922" strokeWidth={2} />
          <Area type="monotone" dataKey="interested" stroke="#f59e0b" fill="#f59e0b22" strokeWidth={2} />
          <Area type="monotone" dataKey="meetings" stroke="#10b981" fill="#10b98122" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
