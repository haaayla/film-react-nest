import { Injectable } from '@nestjs/common';
import { BaseLogger, LogLevel } from './base.logger';

@Injectable()
export class TskvLogger extends BaseLogger {
  stringify(value: unknown): string {
    const text =
      typeof value === 'object' && value !== null
        ? JSON.stringify(value)
        : String(value);
    return text
      .replace(/\\/g, '\\\\')
      .replace(/\t/g, '\\t')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r');
  }

  formatMessage(
    level: LogLevel,
    message: unknown,
    ...optionalParams: unknown[]
  ): string {
    const params = optionalParams.map((param) => this.stringify(param));
    return [
      `level=${level}`,
      `message=${this.stringify(message)}`,
      `optionalParams=${params.join(',')}`,
    ].join('\t');
  }
}
