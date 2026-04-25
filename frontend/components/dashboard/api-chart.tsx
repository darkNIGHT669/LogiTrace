'use client';

import { useEffect, useMemo, useState } from 'react';
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { TooltipProps } from 'recharts';
import { AnimatedCard } from './animated-card';
import { getLiveShipments } from '@/lib/api-client';
import type { Shipment } from '@/types/shipments';

type APIResponseData = {
  timestamp: string;
  latency: number;
  operation: string;
  throughput: number;
};

const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-950 border border-slate-700 rounded-lg p-3 shadow-lg">
        <p className="text-xs text-slate-300 font-mono">{data.timestamp}</p>
        <p className="text-sm font-semibold text-cyan-400 mt-1">
          Latency: <span className="text-white">{data.latency}ms</span>
        </p>
        <p className="text-sm text-blue-400 mt-1">
          Operation: <span className="text-white font-mono">{data.operation}</span>
        </p>
        <p className="text-sm text-slate-300 mt-1">
          Throughput: <span className="text-white">{data.throughput.toLocaleString()} ops/sec</span>
        </p>
      </div>
    );
  }
  return null;
};

export function APIChart() {
  const [data, setData] = useState<APIResponseData[]>([]);

  useEffect(() => {
    let isMounted = true;

    const loadMetrics = async () => {
      try {
        const response = await getLiveShipments();

        const chartRows = response.shipments
          .slice()
          .reverse()
          .map((shipment: Shipment) => ({
            timestamp: shipment.timestamp.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            latency: shipment.latencyMs,
            operation: shipment.status,
            throughput: Math.max(1, Math.round(100000 / shipment.documentScans)),
          }));

        if (isMounted) {
          setData(chartRows);
        }
      } catch (error) {
        console.error('Failed to load real-time metrics', error);
      }
    };

    void loadMetrics();
    const pollInterval = window.setInterval(() => void loadMetrics(), 8000);

    return () => {
      isMounted = false;
      window.clearInterval(pollInterval);
    };
  }, []);

  const averages = useMemo(() => {
    if (data.length === 0) {
      return { avgLatency: 0, peakLatency: 0, avgThroughput: 0 };
    }

    return {
      avgLatency: Math.round(data.reduce((sum, d) => sum + d.latency, 0) / data.length),
      peakLatency: Math.max(...data.map((d) => d.latency)),
      avgThroughput: Math.round(data.reduce((sum, d) => sum + d.throughput, 0) / data.length),
    };
  }, [data]);

  if (data.length === 0) {
    return (
      <AnimatedCard delay={0.3}>
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700/50 rounded-lg p-6">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-white mb-2">Real-Time API Performance</h2>
            <p className="text-sm text-slate-400">Last 30 minutes of MongoDB query latency</p>
          </div>
          <div className="w-full h-80 flex items-center justify-center text-sm text-slate-400">
            Loading chart data...
          </div>
        </div>
      </AnimatedCard>
    );
  }

  return (
    <AnimatedCard delay={0.3}>
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700/50 rounded-lg p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-white mb-2">Real-Time API Performance</h2>
          <p className="text-sm text-slate-400">Last 30 minutes of MongoDB query latency</p>
        </div>

        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgb(51, 65, 85)"
                opacity={0.3}
                vertical={false}
              />
              <XAxis
                dataKey="timestamp"
                stroke="rgb(148, 163, 184)"
                style={{ fontSize: '12px' }}
                tick={{ fill: 'rgb(148, 163, 184)' }}
              />
              <YAxis
                label={{ value: 'Latency (ms)', angle: -90, position: 'insideLeft', fill: 'rgb(148, 163, 184)' }}
                stroke="rgb(148, 163, 184)"
                style={{ fontSize: '12px' }}
                tick={{ fill: 'rgb(148, 163, 184)' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="latency"
                stroke="url(#colorGradient)"
                strokeWidth={2}
                dot={false}
                isAnimationActive={true}
                animationDuration={800}
              />
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.2} />
                </linearGradient>
              </defs>
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4 pt-6 border-t border-slate-700/50">
          <div>
            <p className="text-xs text-slate-400 mb-1">Avg Latency</p>
            <p className="text-lg font-bold text-cyan-400">{averages.avgLatency}ms</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Peak Latency</p>
            <p className="text-lg font-bold text-orange-400">{averages.peakLatency}ms</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Avg Throughput</p>
            <p className="text-lg font-bold text-blue-400">{averages.avgThroughput.toLocaleString()}</p>
          </div>
        </div>
      </div>
    </AnimatedCard>
  );
}
