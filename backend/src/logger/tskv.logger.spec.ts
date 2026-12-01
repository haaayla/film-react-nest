import { TskvLogger } from './tskv.logger';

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

describe('TskvLogger', () => {
  let logger: TskvLogger;

  beforeEach(() => {
    logger = new TskvLogger();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('formatMessage', () => {
    it('разделяет поля табуляцией и записывает их в виде ключ=значение', () => {
      const result = logger.formatMessage('log', 'hello', 'ctx');

      expect(result).toBe('level=log\tmessage=hello\toptionalParams=ctx');
    });

    it('оставляет optionalParams пустым, если параметров нет', () => {
      const result = logger.formatMessage('warn', 'hello');

      expect(result).toBe('level=warn\tmessage=hello\toptionalParams=');
    });

    it('перечисляет несколько параметров через запятую', () => {
      const result = logger.formatMessage('log', 'hello', 'one', 'two');

      expect(result).toBe('level=log\tmessage=hello\toptionalParams=one,two');
    });

    it('записывает все значения как строки', () => {
      const result = logger.formatMessage('log', 10, true);

      expect(result).toBe('level=log\tmessage=10\toptionalParams=true');
    });

    it('превращает объекты в JSON-строку', () => {
      const result = logger.formatMessage('log', { id: 1 }, [1, 2]);

      expect(result).toBe('level=log\tmessage={"id":1}\toptionalParams=[1,2]');
    });

    it('экранирует табуляцию, перенос строки и обратный слеш в значениях', () => {
      const result = logger.formatMessage('log', 'a\tb\nc\rd\\e');

      expect(result).toBe(
        'level=log\tmessage=a\\tb\\nc\\rd\\\\e\toptionalParams=',
      );
    });

    it('не ломает запись: после экранирования остаётся ровно три поля и нет переносов строк', () => {
      const result = logger.formatMessage('log', 'a\tb\nc', 'x\ty');

      expect(result.split('\t')).toHaveLength(3);
      expect(result).not.toContain('\n');
    });
  });

  describe.each(methods)('метод %s', (method, consoleMethod) => {
    it(`пишет запись уровня "${method}" через console.${consoleMethod}`, () => {
      const spy = jest.spyOn(console, consoleMethod).mockImplementation();

      logger[method]('сообщение', 'контекст');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(
        `level=${method}\tmessage=сообщение\toptionalParams=контекст`,
      );
    });
  });
});
