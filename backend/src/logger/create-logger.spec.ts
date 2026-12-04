import { createLogger } from './create-logger';
import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { TskvLogger } from './tskv.logger';

describe('createLogger', () => {
  it('возвращает DevLogger для значения dev', () => {
    expect(createLogger('dev')).toBeInstanceOf(DevLogger);
  });

  it('возвращает JsonLogger для значения json', () => {
    expect(createLogger('json')).toBeInstanceOf(JsonLogger);
  });

  it('возвращает TskvLogger для значения tskv', () => {
    expect(createLogger('tskv')).toBeInstanceOf(TskvLogger);
  });

  it('выбрасывает ошибку для неизвестного значения', () => {
    expect(() => createLogger('xml')).toThrow('Неподдерживаемый LOGGER: xml');
  });
});
