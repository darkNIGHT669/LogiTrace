'use client';

import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle, TrendingUp } from 'lucide-react';
import { AnimatedCard } from './animated-card';
import { getLiveShipments } from '@/lib/api-client';
import type { Shipment } from '@/types/shipments';

type DisplayStatus = 'in-transit' | 'delayed' | 'delivered';

const statusConfig = {
  'in-transit': {
    badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    icon: TrendingUp,
    label: 'In Transit',
  },
  delayed: {
    badge: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    icon: AlertCircle,
    label: 'Delayed',
  },
  delivered: {
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    icon: CheckCircle,
    label: 'Delivered',
  },
};

const toDisplayStatus = (status: string): DisplayStatus => {
  const normalized = status.toLowerCase();
  if (normalized.includes('delivered')) {
    return 'delivered';
  }
  if (normalized.includes('delay')) {
    return 'delayed';
  }
  return 'in-transit';
};

export function LiveFeed() {
  const [shipments, setShipments] = useState<Shipment[]>([]);

  useEffect(() => {
    let isMounted = true;

    const loadShipments = async () => {
      try {
        const data = await getLiveShipments();
        if (isMounted) {
          setShipments(data.shipments);
        }
      } catch (error) {
        console.error('Failed to load live shipments', error);
      }
    };

    void loadShipments();
    const pollInterval = window.setInterval(() => void loadShipments(), 8000);

    return () => {
      isMounted = false;
      window.clearInterval(pollInterval);
    };
  }, []);

  const feedItems = useMemo(
    () =>
      shipments.map((shipment) => ({
        id: shipment.id,
        shipmentId: shipment.trackingNumber,
        status: toDisplayStatus(shipment.status),
        origin: shipment.origin,
        destination: shipment.destination,
        message: `Latency ${shipment.latencyMs}ms • ${shipment.documentScans.toLocaleString()} scans`,
        timestamp: shipment.timestamp.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      })),
    [shipments]
  );

  return (
    <AnimatedCard delay={0.5}>
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700/50 rounded-lg p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-white mb-2">Live Shipment Feed</h2>
          <p className="text-sm text-slate-400">Real-time logistics updates</p>
        </div>

        <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
          {feedItems.map((update) => {
            const statusInfo = statusConfig[update.status];
            const StatusIcon = statusInfo.icon;

            return (
              <div
                key={update.id}
                className="bg-slate-950/50 border border-slate-700/50 rounded-lg p-4 hover:border-slate-600 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <p className="font-mono text-sm font-semibold text-cyan-400 mb-1">{update.shipmentId}</p>
                    <p className="text-sm text-slate-300">
                      <span className="text-slate-400">{update.origin}</span>
                      <span className="text-slate-600 mx-2">→</span>
                      <span className="text-slate-400">{update.destination}</span>
                    </p>
                  </div>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded border ${statusInfo.badge}`}>
                    <StatusIcon className="w-3 h-3" />
                    <span className="text-xs font-semibold">{statusInfo.label}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-400 mb-2">{update.message}</p>

                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-slate-600 rounded-full" />
                  {update.timestamp}
                </p>
              </div>
            );
          })}
          {feedItems.length === 0 && (
            <p className="text-sm text-slate-400">Waiting for shipment events...</p>
          )}
        </div>
      </div>
    </AnimatedCard>
  );
}
