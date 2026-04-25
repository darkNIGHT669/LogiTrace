'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Package, Zap } from 'lucide-react';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { href: '/dashboard/operations', label: 'Operations', icon: Package },
  { href: '/dashboard/performance-lab', label: 'Performance Lab', icon: Zap },
  { href: '/dashboard/shipments', label: 'Shipments', icon: BarChart3 },
];

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api';

export function Sidebar() {
  const pathname = usePathname();
  const [isSimulationMode, setIsSimulationMode] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const checkDataSource = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/performance/compare`, {
          method: 'GET',
          signal: controller.signal,
          cache: 'no-store',
        });

        if (!response.ok) {
          throw new Error('Performance API unavailable');
        }

        setIsSimulationMode(false);
      } catch {
        setIsSimulationMode(true);
      }
    };

    void checkDataSource();

    return () => controller.abort();
  }, []);

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800 h-screen sticky top-0 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">L</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">LogiTrace</h1>
            <p className="text-xs text-slate-400">v2.4.1</p>
            <span
              className={`mt-2 inline-flex rounded border px-2 py-0.5 text-[10px] font-semibold ${
                isSimulationMode
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                  : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              }`}
            >
              {isSimulationMode ? 'Simulation Mode' : 'Live Data'}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-400 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-300 hover:bg-slate-900/50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-900/50 rounded-lg p-3 text-center">
          <p className="text-xs text-slate-400">System Status</p>
          <div className="flex items-center justify-center gap-2 mt-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <p className="text-xs font-semibold text-emerald-400">All Systems Operational</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
