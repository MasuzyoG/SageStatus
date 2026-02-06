import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RefreshTimerProps {
  intervalSeconds: number;
  onRefresh: () => void;
  lastUpdated: Date;
}

export function RefreshTimer({ intervalSeconds, onRefresh, lastUpdated }: RefreshTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(intervalSeconds);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          handleRefresh();
          return intervalSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [intervalSeconds]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const progress = ((intervalSeconds - secondsLeft) / intervalSeconds) * 100;

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>Last updated:</span>
        <span className="font-mono text-foreground">
          {lastUpdated.toLocaleTimeString()}
        </span>
      </div>
      
      <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-secondary/50 border border-border/50">
        <div className="relative w-8 h-8">
          <svg className="w-8 h-8 -rotate-90" viewBox="0 0 32 32">
            <circle
              cx="16"
              cy="16"
              r="14"
              fill="none"
              stroke="hsl(var(--muted))"
              strokeWidth="2"
            />
            <circle
              cx="16"
              cy="16"
              r="14"
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="2"
              strokeDasharray={`${progress * 0.88} 88`}
              className="transition-all duration-1000"
            />
          </svg>
          <button
            onClick={() => {
              setSecondsLeft(intervalSeconds);
              handleRefresh();
            }}
            className="absolute inset-0 flex items-center justify-center hover:bg-secondary/50 rounded-full transition-colors"
          >
            <RefreshCw className={cn(
              'w-4 h-4 text-primary',
              isRefreshing && 'animate-spin'
            )} />
          </button>
        </div>
        <span className="font-mono text-sm">
          {formatTime(secondsLeft)}
        </span>
      </div>
    </div>
  );
}
