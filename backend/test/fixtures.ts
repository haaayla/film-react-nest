import { FilmDto, ScheduleDto } from '../src/films/dto/films.dto';
import { LogLevel } from '../src/logger/base.logger';
import { OrderDto, TicketDto } from '../src/order/dto/order.dto';

export type ConsoleMethod = 'log' | 'error' | 'warn' | 'debug';

export const logMethods: [LogLevel, ConsoleMethod][] = [
  ['log', 'log'],
  ['error', 'error'],
  ['warn', 'warn'],
  ['debug', 'debug'],
  ['verbose', 'log'],
  ['fatal', 'error'],
];

export const film: FilmDto = {
  id: 'film-1',
  rating: 8.5,
  director: 'Режиссёр',
  tags: ['драма'],
  title: 'Название',
  about: 'Кратко',
  description: 'Описание',
  image: '/image.jpg',
  cover: '/cover.jpg',
};

export const session: ScheduleDto = {
  id: 'session-1',
  daytime: '2026-12-02T10:00:00.000Z',
  hall: 1,
  rows: 5,
  seats: 10,
  price: 350,
  taken: [],
};

export const makeTicket = (overrides: Partial<TicketDto> = {}): TicketDto => ({
  film: film.id,
  session: session.id,
  daytime: session.daytime,
  row: 1,
  seat: 1,
  price: session.price,
  ...overrides,
});

export const makeOrder = (tickets: TicketDto[]): OrderDto => ({
  email: 'user@example.com',
  phone: '+79990000000',
  tickets,
});
