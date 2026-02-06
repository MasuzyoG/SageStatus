import { ShowBreakdown } from '@/types/integration';
import { Clock } from 'lucide-react';

interface NotInErpSummaryProps {
  breakdowns: ShowBreakdown[];
}

export function NotInErpSummary({ breakdowns }: NotInErpSummaryProps) {
  const pendingData = breakdowns
    .map(b => ({
      showId: b.showId,
      showName: b.showName,
      pending: b.pending,
    }))
    .filter(b => b.pending > 0)
    .sort((a, b) => b.pending - a.pending);

  if (pendingData.length === 0) {
    return (
      <div className="glass-card rounded-lg p-4 animate-fade-in">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-success" />
          <p className="text-muted-foreground">All documents synced - nothing waiting for integration</p>
        </div>
      </div>
    );
  }

  const totalPending = pendingData.reduce((sum, item) => sum + item.pending, 0);

  return (
    <div className="glass-card rounded-lg p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-warning" />
          <h3 className="font-semibold">Pending Integration</h3>
        </div>
        <span className="text-sm text-muted-foreground">
          Total: <span className="font-mono font-semibold text-warning">{totalPending}</span> waiting
        </span>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {pendingData.map(item => (
          <div
            key={item.showId}
            className="p-3 rounded-lg border bg-warning/10 border-warning/30"
          >
            <p className="font-mono text-sm font-semibold text-primary truncate" title={item.showId}>
              {item.showId}
            </p>
            <p className="text-2xl font-bold text-warning">
              {item.pending}
            </p>
            <p className="text-xs text-muted-foreground">waiting for sync</p>
          </div>
        ))}
      </div>
    </div>
  );
}
