import { OrderSummaryRow } from '@/types/integration';
import { cn } from '@/lib/utils';
import { FileText, CreditCard, Receipt } from 'lucide-react';

interface IntegrationTableProps {
  records: OrderSummaryRow[];
}

const typeIcon = {
  invoice: FileText,
  payment: CreditCard,
  credit_note: Receipt,
};

export function IntegrationTable({ records }: IntegrationTableProps) {
  const sorted = [...records].sort((a, b) => b.total - a.total);

  return (
    <div className="glass-card rounded-lg overflow-hidden animate-fade-in">
      <div className="p-4 border-b border-border/50">
        <h3 className="text-lg font-semibold">Daily Summary</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Totals by location and document type (today)
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/50 bg-secondary/30">
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Location
              </th>
              <th className="text-left p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Type
              </th>
              <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Total
              </th>
              <th className="text-right p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Not In ERP
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((record, index) => {
              const Icon = typeIcon[record.orderType] || FileText;
              return (
                <tr
                  key={`${record.locationId}-${record.orderDescription}`}
                  className={cn(
                    'border-b border-border/30 hover:bg-secondary/20 transition-colors',
                    index % 2 === 0 && 'bg-secondary/10'
                  )}
                >
                  <td className="p-4">
                    <div className="text-sm font-medium">{record.locationName}</div>
                    <div className="text-xs text-muted-foreground font-mono">{record.locationId}</div>
                  </td>
                  <td className="p-4">
                    <span className="flex items-center gap-2 text-sm">
                      <Icon className="w-4 h-4 text-muted-foreground" />
                      {record.orderDescription}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <span className="font-mono text-sm">{record.total}</span>
                  </td>
                  <td className="p-4 text-right">
                    <span className={cn('font-mono text-sm', record.notInErp > 0 && 'text-destructive')}>
                      {record.notInErp}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {sorted.length === 0 && (
        <div className="p-4 text-center text-sm text-muted-foreground">
          No records found for today.
        </div>
      )}
    </div>
  );
}
