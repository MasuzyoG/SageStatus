import { useState, useCallback, useEffect } from 'react';
import { FileCheck, Clock, AlertTriangle, FileStack, Activity } from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { RefreshTimer } from '@/components/dashboard/RefreshTimer';
import { IntegrationTable } from '@/components/dashboard/IntegrationTable';
import { ShowBreakdownCard } from '@/components/dashboard/ShowBreakdownCard';
import { NotInErpSummary } from '@/components/dashboard/NotInErpSummary';
import { FailedIntegrationSummary } from '@/components/dashboard/FailedIntegrationSummary';
import { DashboardStats, OrderSummaryRow, ShowBreakdown } from '@/types/integration';

const REFRESH_INTERVAL = 900; 
const API_BASE = 'http://localhost:5000';

const Index = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalInvoices: 0,
    integrated: 0,
    pending: 0,
    failed: 0,
    lastUpdated: new Date(),
  });
  const [breakdowns, setBreakdowns] = useState<ShowBreakdown[]>([]);
  const [records, setRecords] = useState<OrderSummaryRow[]>([]);

  const handleRefresh = useCallback(async () => {
    const response = await fetch(`${API_BASE}/api/dashboard`);
    if (!response.ok) {
      throw new Error('Failed to fetch dashboard data.');
    }
    const data = await response.json();
    setStats({
      ...data.stats,
      lastUpdated: new Date(data.stats.lastUpdated),
    });
    setBreakdowns(data.breakdowns);
    setRecords(data.records);
  }, []);

  useEffect(() => {
    handleRefresh().catch(console.error);
  }, [handleRefresh]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/30 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Activity className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">ERP Integration Status</h1>
                <p className="text-sm text-muted-foreground">Real-time invoice integration monitoring</p>
              </div>
            </div>
            
            <RefreshTimer
              intervalSeconds={REFRESH_INTERVAL}
              onRefresh={handleRefresh}
              lastUpdated={stats.lastUpdated}
            />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Stats Grid */}
        <section className="data-grid mb-8">
          <StatCard
            title="Total Documents"
            value={stats.totalInvoices}
            icon={FileStack}
            description="All invoices, payments & credit notes"
          />
          <StatCard
            title="Integrated"
            value={stats.integrated}
            icon={FileCheck}
            variant="success"
            description="Successfully synced to ERP"
          />
          <StatCard
            title="Pending"
            value={stats.pending}
            icon={Clock}
            variant="warning"
            description="Awaiting integration"
          />
          <StatCard
            title="Failed"
            value={stats.failed}
            icon={AlertTriangle}
            variant="destructive"
            description="Requires attention"
          />
        </section>

        {/* Pending - Waiting for next integration */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-warning rounded-full" />
            Awaiting Next Integration
          </h2>
          <NotInErpSummary breakdowns={breakdowns} />
        </section>

        {/* Failed - Has errors, won't integrate */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-destructive rounded-full" />
            Integration Errors
          </h2>
          <FailedIntegrationSummary breakdowns={breakdowns} />
        </section>

        {/* Show Breakdowns */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="w-1 h-6 bg-primary rounded-full" />
            Breakdown by Show
          </h2>
          <div className="space-y-3">
            {breakdowns.map(breakdown => (
              <ShowBreakdownCard key={breakdown.showId} breakdown={breakdown} />
            ))}
          </div>
        </section>

        {/* Integration Table */}
        <section>
          <IntegrationTable records={records} />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-6 mt-12">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>ERP Integration Dashboard • Developed by Masuzyo goma</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
