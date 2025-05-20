import type { LogEntry } from '@/lib/core/server/logs';

interface LogLineProps {
  log: LogEntry;
}

export default function LogLine({ log }: LogLineProps) {
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'error':
        return 'text-red-500 bg-red-50 dark:bg-red-950/30';
      case 'warn':
        return 'text-yellow-500 bg-yellow-50 dark:bg-yellow-950/30';
      case 'info':
        return 'text-green-500 bg-green-50 dark:bg-green-950/30';
      case 'debug':
        return 'text-blue-500 bg-blue-50 dark:bg-blue-950/30';
      default:
        return 'text-gray-700 bg-gray-50 dark:bg-gray-800/30';
    }
  };

  return (
    <div className="grid grid-cols-12 border-b px-2 text-xs hover:bg-muted/50">
      <div className="col-span-2 truncate py-2">{log.timestamp}</div>
      <div className={`col-span-1 h-full rounded py-2 text-center font-semibold ${getLevelColor(log.level)}`}>
        {log.level.toUpperCase()}
      </div>
      <div className="col-span-2 truncate py-2">{log.source}</div>
      <div className="col-span-7 whitespace-pre-wrap break-words py-2">{log.message}</div>
    </div>
  );
}
