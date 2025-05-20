import type winston from 'winston';
import { createLogger, format, transports } from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import util from 'node:util';

function formatArgs(args: unknown[]) {
  return args
    .map((arg) => (typeof arg === 'object' ? util.inspect(arg, { depth: null, colors: false }) : arg))
    .join(' ');
}

class Logger {
  constructor(private readonly logger: winston.Logger) {}

  error(...args: unknown[]) {
    this.logger.error(formatArgs(args));
  }

  warn(...args: unknown[]) {
    this.logger.warn(formatArgs(args));
  }

  debug(...args: unknown[]) {
    this.logger.debug(formatArgs(args));
  }

  info(...args: unknown[]) {
    this.logger.info(formatArgs(args));
  }

  log(...args: unknown[]) {
    this.logger.debug(formatArgs(args));
  }
}

// Use a global singleton
const globalForLogger = globalThis as unknown as {
  _logger?: Logger;
};

if (!globalForLogger._logger) {
  const fmt = format.combine(
    format.simple(),
    format.timestamp({ format: 'M/DD H:mm:ss' }),
    format.colorize(),
    format.printf(({ timestamp, level, message, ...others }) => {
      return `${timestamp} ${level}: ${message} ${Object.keys(others).length ? JSON.stringify(others) : ''}`;
    }),
  );

  const logger = createLogger({
    level: process.env.LOG_LEVEL || 'debug',
    format: fmt,
    transports: [
      new DailyRotateFile({
        dirname: 'logs',
        filename: 'app-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '14d',
        auditFile: 'logs/audit.json',
      }),
      new DailyRotateFile({
        dirname: 'logs',
        filename: 'errors-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '30d',
        level: 'warn',
        auditFile: 'logs/error-audit.json',
      }),
    ],
  });

  logger.exceptions.handle(new transports.Console({}));

  // if (process.env.NODE_ENV !== 'production') {
  logger.add(new transports.Console({}));
  // }

  globalForLogger._logger = new Logger(logger);
}

const log = globalForLogger._logger;
export default log;
