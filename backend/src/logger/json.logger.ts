import { Injectable } from '@nestjs/common';
import { BaseLogger, LogLevel } from './base.logger';

@Injectable()
export class JsonLogger extends BaseLogger {
  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    return JSON.stringify({ level, message, optionalParams });
  }
}
