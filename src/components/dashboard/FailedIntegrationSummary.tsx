import { IntegrationErrorLog } from '@/types/integration';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FailedIntegrationSummaryProps {
  errors: IntegrationErrorLog[];
}

export function FailedIntegrationSummary({ errors }: FailedIntegrationSummaryProps) {
  if (!errors || errors.length === 0) {
    return (
      <div className="glass-card rounded-lg p-4 animate-fade-in">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-success" />
          <p className="text-muted-foreground">No integration errors - all processed documents synced successfully</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-lg overflow-hidden animate-fade-in">
      <div className="p-4 border-b border-border/50">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-destructive" />
          <h3 className="font-semibold">Integration Error Log</h3>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Latest integration log details
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/50 bg-secondary/30">
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Date / Time
              </th>
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Trans No
              </th>
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Type
              </th>
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Customer
              </th>
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Item
              </th>
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Message
              </th>
            </tr>
          </thead>
          <tbody>
            {errors.map((row, index) => (
              <tr
                key={`${row.lLogNO}-${row.TransNo}-${index}`}
                className={cn(
                  'border-b border-border/30 hover:bg-secondary/20 transition-colors',
                  index % 2 === 0 && 'bg-secondary/10'
                )}
              >
                <td className="p-4 text-sm text-muted-foreground font-mono">
                  {row.TransDate} {row.TransTime}
                </td>
                <td className="p-4 text-sm font-mono">{row.TransNo}</td>
                <td className="p-4 text-sm">{row.TransType}</td>
                <td className="p-4 text-sm font-mono">{row.CustomerNo}</td>
                <td className="p-4 text-sm font-mono">{row.ItemNo}</td>
                <td className="p-4 text-sm text-destructive">{row.Message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
