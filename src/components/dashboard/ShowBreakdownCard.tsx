import { useState } from 'react';
import { ShowBreakdown } from '@/types/integration';
import { ChevronDown, ChevronRight, Package, Store } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ShowBreakdownCardProps {
  breakdown: ShowBreakdown;
}

export function ShowBreakdownCard({ breakdown }: ShowBreakdownCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const successRate = breakdown.total > 0 
    ? Math.round((breakdown.integrated / breakdown.total) * 100) 
    : 0;

  return (
    <div className="glass-card rounded-lg overflow-hidden animate-fade-in">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between hover:bg-secondary/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Package className="w-5 h-5 text-primary" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold">{breakdown.showName}</h3>
            <p className="text-xs text-muted-foreground font-mono">{breakdown.showId}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-success" />
              <span className="font-mono">{breakdown.integrated}</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-warning" />
              <span className="font-mono">{breakdown.pending}</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-destructive" />
              <span className="font-mono">{breakdown.failed}</span>
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="w-24 h-2 bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-success rounded-full transition-all duration-500"
                style={{ width: `${successRate}%` }}
              />
            </div>
            <span className="text-sm font-mono w-12">{successRate}%</span>
          </div>

          {isExpanded ? (
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          ) : (
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-border/50 bg-secondary/10">
          <div className="p-4 grid gap-3">
            {breakdown.stores.map(store => {
              const storeTotal = 
                store.invoices.integrated + store.invoices.pending + store.invoices.failed +
                store.payments.integrated + store.payments.pending + store.payments.failed +
                store.creditNotes.integrated + store.creditNotes.pending + store.creditNotes.failed;

              if (storeTotal === 0) return null;

              return (
                <div key={store.storeId} className="p-3 rounded-lg bg-card/50 border border-border/30">
                  <div className="flex items-center gap-2 mb-3">
                    <Store className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium text-sm">{store.storeName}</span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-muted-foreground mb-1">Invoices</p>
                      <div className="flex gap-2">
                        <span className={cn('px-2 py-0.5 rounded', store.invoices.integrated > 0 && 'bg-success/20 text-success')}>
                          {store.invoices.integrated}
                        </span>
                        <span className={cn('px-2 py-0.5 rounded', store.invoices.pending > 0 && 'bg-warning/20 text-warning')}>
                          {store.invoices.pending}
                        </span>
                        <span className={cn('px-2 py-0.5 rounded', store.invoices.failed > 0 && 'bg-destructive/20 text-destructive')}>
                          {store.invoices.failed}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-muted-foreground mb-1">Payments</p>
                      <div className="flex gap-2">
                        <span className={cn('px-2 py-0.5 rounded', store.payments.integrated > 0 && 'bg-success/20 text-success')}>
                          {store.payments.integrated}
                        </span>
                        <span className={cn('px-2 py-0.5 rounded', store.payments.pending > 0 && 'bg-warning/20 text-warning')}>
                          {store.payments.pending}
                        </span>
                        <span className={cn('px-2 py-0.5 rounded', store.payments.failed > 0 && 'bg-destructive/20 text-destructive')}>
                          {store.payments.failed}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-muted-foreground mb-1">Credit Notes</p>
                      <div className="flex gap-2">
                        <span className={cn('px-2 py-0.5 rounded', store.creditNotes.integrated > 0 && 'bg-success/20 text-success')}>
                          {store.creditNotes.integrated}
                        </span>
                        <span className={cn('px-2 py-0.5 rounded', store.creditNotes.pending > 0 && 'bg-warning/20 text-warning')}>
                          {store.creditNotes.pending}
                        </span>
                        <span className={cn('px-2 py-0.5 rounded', store.creditNotes.failed > 0 && 'bg-destructive/20 text-destructive')}>
                          {store.creditNotes.failed}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
