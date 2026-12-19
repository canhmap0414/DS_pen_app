import * as path from 'path';
import { createLogger, format, transports } from 'winston';
import { env } from './env.config';

/** Ghi log ra file trong reports/logs — không in ra stdout để report sạch */
export const logger = createLogger({
  level: env.logLevel,
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.printf(({ timestamp, level, message }) =>
      `${timestamp} [worker ${process.env.TEST_WORKER_INDEX ?? '-'}] ${level.toUpperCase()} ${message}`),
  ),
  transports: [
    new transports.File({ filename: path.join('reports', 'logs', 'test-execution.log') }),
  ],
});
