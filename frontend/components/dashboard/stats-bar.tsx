'use client';

import { useEffect, useMemo, useState } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { AnimatedCard } from './animated-card';
import { stats } from '@/lib/mockData';
import { getLiveShipments, getPerformanceComparison } from '@/lib/api-client';
import { emptyPerformanceCompareResponse } from '@/types/performance';

export function StatsBar() {
  const [comparisonData, setComparisonData] = useState(emptyPerformanceCompareResponse);
  const [activeShipmentsCount, setActiveShipmentsCount] = useState(stats.activeShipments.value);

  useEffect(() => {
    let isMounted = true;

    const loadPerformance = async () => {
      try {
        const [performance, liveShipments] = await Promise.all([
          getPerformanceComparison(),
          getLiveShipments()
        ]);
        if (isMounted) {
          setComparisonData(performance);
          setActiveShipmentsCount(liveShipments.shipments.length);
        }
      } catch (error) {
        console.error('Failed to load performance comparison', error);
      }
    };

    void loadPerformance();
    const pollInterval = window.setInterval(() => void loadPerformance(), 10000);

    return () => {
      isMounted = false;
      window.clearInterval(pollInterval);
    };
  }, []);

  const systemLatency = useMemo(() => {
    const avgLatency = comparisonData.optimized.avgLatency || stats.systemLatency.value;
    const trendValue = `${comparisonData.metadata.latencyImprovementPct || 0}%`;

    return {
      value: avgLatency,
      unit: 'ms',
      trend: `-${trendValue}`,
      trendUp: false,
    };
  }, [comparisonData]);

  const statItems = [
    {
      label: stats.activeShipments.label,
      value: activeShipmentsCount.toLocaleString(),
      trend: stats.activeShipments.trend,
      trendUp: stats.activeShipments.trendUp,
      icon: TrendingUp,
    },
    {
      label: 'System Latency',
      value: `${systemLatency.value}${systemLatency.unit}`,
      trend: systemLatency.trend,
      trendUp: systemLatency.trendUp,
      icon: TrendingDown,
    },
    {
      label: stats.optimizationGain.label,
      value: `${comparisonData.metadata.latencyImprovementPct || stats.optimizationGain.value}${stats.optimizationGain.unit}`,
      trend: `+${comparisonData.metadata.throughputGainPct || 0}% tp`,
      trendUp: (comparisonData.metadata.throughputGainPct ?? 0) > 0,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {statItems.map((stat, index) => {
        const Icon = stat.icon;

        return (
          <AnimatedCard key={stat.label} delay={index * 0.1}>
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700/50 rounded-lg p-6 hover:border-slate-600 transition-all">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-slate-400 mb-2">{stat.label}</p>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.trendUp ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                  <Icon className={`w-6 h-6 ${stat.trendUp ? 'text-emerald-400' : 'text-red-400'}`} />
                </div>
              </div>
              <div className={`text-xs font-semibold ${stat.trendUp ? 'text-emerald-400' : 'text-red-400'}`}>
                {stat.trend} from last hour
              </div>
            </div>
          </AnimatedCard>
        );
      })}
    </div>
  );
}
