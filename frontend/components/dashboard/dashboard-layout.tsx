'use client';

import { Sidebar } from './sidebar';
import { StatsBar } from './stats-bar';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showStats?: boolean;
}

export function DashboardLayout({
  children,
  title = 'Dashboard',
  subtitle = 'Welcome back to LogiTrace • System running at optimal capacity',
  showStats = true,
}: DashboardLayoutProps) {
  return (
    <div className="flex h-screen bg-slate-950">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">{title}</h1>
            <p className="text-slate-400">{subtitle}</p>
          </div>

          {/* Stats Bar */}
          {showStats && <StatsBar />}

          {children}
        </div>
      </main>
    </div>
  );
}
