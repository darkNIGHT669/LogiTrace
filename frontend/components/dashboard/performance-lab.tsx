'use client';

import { useEffect, useMemo, useState } from 'react';
import { performanceMetrics } from '@/lib/mockData';
import { AnimatedCard } from './animated-card';
import { DeltaIndicator } from './delta-indicator';
import { ArrowRight } from 'lucide-react';
import { BarChart, LineChart } from '@tremor/react';
import { getPerformanceComparison, getPerformanceHistory } from '@/lib/api-client';
import type { PerformanceCompareResponse, PerformanceHistoryResponse } from '@/types/performance';

type MetricKey = 'avgLatency' | 'documentScans' | 'throughput' | 'memoryUsage';

const metricConfig: Array<{
  key: MetricKey;
  name: string;
  unit: string;
  lowerIsBetter: boolean;
}> = [
  { key: 'avgLatency', name: 'Avg Latency', unit: 'ms', lowerIsBetter: true },
  { key: 'documentScans', name: 'Document Scans', unit: 'docs', lowerIsBetter: true },
  { key: 'throughput', name: 'Throughput', unit: 'ops/sec', lowerIsBetter: false },
  { key: 'memoryUsage', name: 'Memory Usage', unit: 'MB', lowerIsBetter: true },
];

const buildSimulationResponse = (): PerformanceCompareResponse => {
  const [queryLatency, documentScans, throughput, memoryUsage] = performanceMetrics;

  return {
    standard: {
      avgLatency: queryLatency.standard,
      documentScans: documentScans.standard,
      throughput: throughput.standard,
      memoryUsage: memoryUsage.standard,
    },
    optimized: {
      avgLatency: queryLatency.optimized,
      documentScans: documentScans.optimized,
      throughput: throughput.optimized,
      memoryUsage: memoryUsage.optimized,
    },
    metadata: {
      latencyImprovementPct: Math.round(((queryLatency.standard - queryLatency.optimized) / queryLatency.standard) * 100),
      operation: '$group + $match',
      source: 'simulation',
      scanReductionPct: Math.round(((documentScans.standard - documentScans.optimized) / documentScans.standard) * 100),
      throughputGainPct: Math.round(((throughput.optimized - throughput.standard) / throughput.standard) * 100),
      benchmarkWindowMinutes: 120,
      generatedAt: new Date().toISOString(),
      cacheHit: false,
      finOps: {
        standardCostPerMillionUsd: 7800,
        optimizedCostPerMillionUsd: 4300,
        savingsPerMillionUsd: 3500,
        savingsPct: 44.87,
        methodology:
          'Linear FinOps proxy: cost ≈ documentScans × readUnitUsd + avgLatency × cpuMsUsd (per request), extrapolated to 1M requests.',
        assumptionNote:
          'Simulation values for demo UI when API is unavailable; live path uses env-tunable FINOPS_* rates.',
      },
    },
  };
};

export function PerformanceLab() {
  const [data, setData] = useState<PerformanceCompareResponse | null>(null);
  const [history, setHistory] = useState<PerformanceHistoryResponse | null>(null);
  const [simulationMode, setSimulationMode] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadPerformance = async () => {
      try {
        const response = await getPerformanceComparison();
        if (!controller.signal.aborted) {
          setData(response);
        }
        setSimulationMode(false);
      } catch {
        // Interview-friendly fallback so the UI remains useful when backend is unavailable.
        setData(buildSimulationResponse());
        setSimulationMode(true);
      }
    };

    const loadHistory = async () => {
      try {
        const response = await getPerformanceHistory();
        if (!controller.signal.aborted) {
          setHistory(response);
        }
      } catch {
        /* history is best-effort */
      }
    };

    void loadPerformance();
    void loadHistory();
    const pollInterval = window.setInterval(() => {
      void loadPerformance();
      void loadHistory();
    }, 10000);

    return () => {
      controller.abort();
      window.clearInterval(pollInterval);
    };
  }, []);

  const activeData = useMemo(() => data ?? buildSimulationResponse(), [data]);
  const overallGain = activeData.metadata.latencyImprovementPct;
  const chartData = useMemo(
    () =>
      metricConfig.map((metric) => ({
        metric: metric.name,
        Standard: activeData.standard[metric.key],
        Optimized: activeData.optimized[metric.key],
      })),
    [activeData]
  );

  const historyChartData = useMemo(() => {
    if (!history?.items.length) {
      return [];
    }
    return [...history.items]
      .reverse()
      .map((item) => ({
        time: new Date(item.createdAt).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        'Latency gain %': item.latencyImprovementPct,
        'Scan reduction %': item.scanReductionPct,
      }));
  }, [history]);

  return (
    <AnimatedCard delay={0.4}>
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700/50 rounded-lg p-6">
        <div className="mb-8">
          <h2 className="text-lg font-bold text-white mb-2">Performance Lab</h2>
          <p className="text-sm text-slate-400">Query optimization benchmarks: Standard vs Optimized Pipeline</p>
          {simulationMode && (
            <p className="mt-3 inline-flex items-center rounded border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
              Simulation Mode: backend unavailable, showing fallback metrics.
            </p>
          )}
        </div>

        <div className="mb-6 rounded-lg border border-slate-700/50 bg-slate-950/50 p-4">
          <h3 className="mb-1 text-sm font-bold text-slate-300">Standard vs Optimized Query Profile</h3>
          <p className="mb-4 text-xs text-slate-400">Tremor chart powered by backend benchmark payload</p>
          <BarChart
            className="h-72"
            data={chartData}
            index="metric"
            categories={['Standard', 'Optimized']}
            colors={['orange', 'cyan']}
            valueFormatter={(value) => value.toLocaleString()}
            yAxisWidth={72}
            showLegend
            showGridLines
          />
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4">
            <p className="text-xs text-slate-300 mb-2">Scan Reduction</p>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-emerald-400">-{activeData.metadata.scanReductionPct}%</p>
              <DeltaIndicator value={activeData.metadata.scanReductionPct} isNegativeGood />
            </div>
          </div>
          <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-4">
            <p className="text-xs text-slate-300 mb-2">Throughput Gain</p>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-cyan-400">+{activeData.metadata.throughputGainPct}%</p>
              <DeltaIndicator value={activeData.metadata.throughputGainPct} />
            </div>
          </div>
          <div className="rounded-lg border border-violet-500/30 bg-violet-500/10 p-4">
            <p className="text-xs text-slate-300 mb-2">FinOps Savings / 1M req</p>
            <p className="text-2xl font-bold text-violet-400">
              ${activeData.metadata.finOps.savingsPerMillionUsd.toLocaleString()}
            </p>
            <p className="text-xs text-slate-300 mt-1">({activeData.metadata.finOps.savingsPct}% lower compute cost)</p>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">{activeData.metadata.finOps.methodology}</p>
          </div>
        </div>

        {historyChartData.length > 1 && (
          <div className="mb-6 rounded-lg border border-slate-700/50 bg-slate-950/50 p-4">
            <h3 className="mb-1 text-sm font-bold text-slate-300">Optimization trajectory (live samples)</h3>
            <p className="mb-4 text-xs text-slate-400">
              Rolling benchmark snapshots persisted from the aggregation pipeline (throttled writes).
            </p>
            <LineChart
              className="h-64"
              data={historyChartData}
              index="time"
              categories={['Latency gain %', 'Scan reduction %']}
              colors={['emerald', 'violet']}
              valueFormatter={(v) => `${v}%`}
              yAxisWidth={56}
              showLegend
              showGridLines
              curveType="monotone"
            />
          </div>
        )}

        {/* Comparison Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Standard Query Column */}
          <div>
            <div className="bg-slate-950/50 border border-slate-700/50 rounded-lg p-6 mb-6">
              <h3 className="text-sm font-bold text-slate-300 mb-6">Standard Query</h3>
              <div className="space-y-6">
                {metricConfig.map((metric) => (
                  <div key={metric.key}>
                    <p className="text-xs text-slate-400 mb-2">{metric.name}</p>
                    <p className="text-2xl font-bold text-white">
                      {activeData.standard[metric.key].toLocaleString()}
                      <span className="text-sm text-slate-400 ml-1">{metric.unit}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Optimized Pipeline Column */}
          <div>
            <div className="bg-slate-950/50 border border-slate-700/50 rounded-lg p-6 mb-6">
              <h3 className="text-sm font-bold text-slate-300 mb-6">Optimized Pipeline</h3>
              <div className="space-y-6">
                {metricConfig.map((metric) => {
                  const standardValue = activeData.standard[metric.key];
                  const optimizedValue = activeData.optimized[metric.key];
                  const delta = metric.lowerIsBetter
                    ? Math.round(((standardValue - optimizedValue) / standardValue) * 100)
                    : Math.round(((optimizedValue - standardValue) / standardValue) * 100);

                  return (
                    <div key={metric.key}>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs text-slate-400">{metric.name}</p>
                        <DeltaIndicator
                          value={delta}
                          isNegativeGood={metric.lowerIsBetter}
                        />
                      </div>
                      <p className="text-2xl font-bold text-cyan-400">
                        {optimizedValue.toLocaleString()}
                        <span className="text-sm text-slate-400 ml-1">{metric.unit}</span>
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Overall Gain */}
        <div className="bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/30 rounded-lg p-6 mt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-2">Overall Performance Gain</p>
              <p className="text-4xl font-bold text-emerald-400">+{overallGain}%</p>
              <p className="text-xs text-slate-400 mt-1">
                {simulationMode
                  ? 'Showing simulation data while backend reconnects.'
                  : `Live API data from ${activeData.metadata.operation} benchmark. Window: ${activeData.metadata.benchmarkWindowMinutes}m · ${activeData.metadata.cacheHit ? 'cache hit' : 'fresh sample'}.`}
              </p>
            </div>
            <div className="text-emerald-400">
              <ArrowRight className="w-12 h-12" />
            </div>
          </div>
        </div>
      </div>
    </AnimatedCard>
  );
}
