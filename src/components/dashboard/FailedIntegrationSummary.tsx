import { ShowBreakdown } from '@/types/integration';
import { AlertTriangle } from 'lucide-react';

interface FailedIntegrationSummaryProps {
  breakdowns: ShowBreakdown[];
}

export function FailedIntegrationSummary({ breakdowns }: FailedIntegrationSummaryProps) {
  const failedData = breakdowns
    .map(b => ({
      showId: b.showId,
      showName: b.showName,
      failed: b.failed,
    }))
    .filter(b => b.failed > 0)
    .sort((a, b) => b.failed - a.failed);

  if (failedData.length === 0) {
    return (
      <div className="glass-card rounded-lg p-4 animate-fade-in">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-success" />
          <p className="text-muted-foreground">No integration errors - all processed documents synced successfully</p>
        </div>
      </div>
    );
  }

  const totalFailed = failedData.reduce((sum, item) => sum + item.failed, 0);

  return (
    <div className="glass-card rounded-lg p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-destructive" />
          <h3 className="font-semibold">Integration Errors</h3>
        </div>
        <span className="text-sm text-muted-foreground">
          Total: <span className="font-mono font-semibold text-destructive">{totalFailed}</span> failed
        </span>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {failedData.map(item => (
          <div
            key={item.showId}
            className="p-3 rounded-lg border bg-destructive/10 border-destructive/30"
          >
            <p className="font-mono text-sm font-semibold text-primary truncate" title={item.showId}>
              {item.showId}
            </p>
            <p className="text-2xl font-bold text-destructive">
              {item.failed}
            </p>
            <p className="text-xs text-muted-foreground">with errors</p>
          </div>
        ))}
      </div>
    </div>
  );
}
