import { cn } from '@/lib/utils';
import { IntegrationStatus } from '@/types/integration';

interface StatusBadgeProps {
  status: IntegrationStatus;
  showPulse?: boolean;
}

const statusConfig = {
  integrated: {
    label: 'Integrated',
    className: 'bg-success/20 text-success border-success/30',
    dotClass: 'bg-success',
  },
  pending: {
    label: 'Pending',
    className: 'bg-warning/20 text-warning border-warning/30',
    dotClass: 'bg-warning',
  },
  failed: {
    label: 'Failed',
    className: 'bg-destructive/20 text-destructive border-destructive/30',
    dotClass: 'bg-destructive',
  },
};

export function StatusBadge({ status, showPulse = false }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span className={cn(
      'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border',
      config.className
    )}>
      <span className={cn(
        'w-2 h-2 rounded-full',
        config.dotClass,
        showPulse && status === 'pending' && 'animate-pulse'
      )} />
      {config.label}
    </span>
  );
}
