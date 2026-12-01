import { JsonLogger } from './json.logger';

type LogMethod = 'log' | 'error' | 'warn' | 'debug' | 'verbose' | 'fatal';
type ConsoleMethod = 'log' | 'error' | 'warn' | 'debug';

const methods: [LogMethod, ConsoleMethod][] = [
  ['log', 'log'],
  ['error', 'error'],
  ['warn', 'warn'],
  ['debug', 'debug'],
  ['verbose', 'log'],
  ['fatal', 'error'],
];

describe('JsonLogger', () => {
  let logger: JsonLogger;

  beforeEach(() => {
    logger = new JsonLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('formatMessage', () => {
    it('собирает уровень, сообщение и параметры в JSON-строку', () => {
      const result = logger.formatMessage('log', 'hello', 'ctx', { a: 1 });

      expect(JSON.parse(result)).toEqual({
        level: 'log',
        message: 'hello',
        optionalParams: ['ctx', { a: 1 }],
      });
    });

    it('возвращает пустой массив optionalParams, если параметров нет', () => {
      const result = logger.formatMessage('warn', 'hello');

      expect(JSON.parse(result)).toEqual({
        level: 'warn',
        message: 'hello',
        optionalParams: [],
      });
    });

    it('сохраняет валидный JSON, если в сообщении есть кавычки и переносы строк', () => {
      const message = 'строка "в кавычках"\nвторая строка';

      const result = logger.formatMessage('log', message);

      expect(JSON.parse(result).message).toBe(message);
      expect(result).not.toContain('\n');
    });

    it('сохраняет тип значений, не превращая числа в строки', () => {
      const result = logger.formatMessage('log', 10);

      expect(JSON.parse(result).message).toBe(10);
    });
  });

  describe.each(methods)('метод %s', (method, consoleMethod) => {
    it(`пишет запись уровня "${method}" через console.${consoleMethod}`, () => {
      const spy = jest.spyOn(console, consoleMethod).mockImplementation();

      logger[method]('сообщение', 'контекст');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(
        JSON.stringify({
          level: method,
          message: 'сообщение',
          optionalParams: ['контекст'],
        }),
      );
    });
  });
});
