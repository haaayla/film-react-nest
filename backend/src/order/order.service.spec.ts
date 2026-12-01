import { BadRequestException } from '@nestjs/common';
import { makeOrder, makeTicket, session } from '../../test/fixtures';
import { FilmsRepository } from '../repository/films.repository';
import { OrderService } from './order.service';

describe('OrderService', () => {
  let service: OrderService;
  let repository: jest.Mocked<FilmsRepository>;

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      findSchedule: jest.fn().mockResolvedValue([session]),
      takeSeats: jest.fn().mockResolvedValue(true),
      releaseSeats: jest.fn().mockResolvedValue(undefined),
    };
    service = new OrderService(repository);
  });

  describe('create', () => {
    it('возвращает все билеты заказа, добавляя каждому уникальный id', async () => {
      const tickets = [makeTicket({ seat: 1 }), makeTicket({ seat: 2 })];

      const result = await service.create(makeOrder(tickets));

      expect(result.total).toBe(2);
      expect(result.items).toEqual([
        { ...tickets[0], id: expect.any(String) },
        { ...tickets[1], id: expect.any(String) },
      ]);
      expect(result.items[0].id).not.toBe(result.items[1].id);
    });

    it('занимает места выбранного сеанса в репозитории', async () => {
      const tickets = [makeTicket({ seat: 1 }), makeTicket({ seat: 2 })];

      await service.create(makeOrder(tickets));

      expect(repository.takeSeats).toHaveBeenCalledTimes(1);
      expect(repository.takeSeats).toHaveBeenCalledWith(
        'film-1',
        'session-1',
        tickets,
      );
    });

    it('занимает места отдельно для каждого сеанса, если в заказе их несколько', async () => {
      repository.findSchedule.mockResolvedValue([
        session,
        { ...session, id: 'session-2' },
      ]);
      const tickets = [
        makeTicket({ session: 'session-1' }),
        makeTicket({ session: 'session-2' }),
      ];

      await service.create(makeOrder(tickets));

      expect(repository.takeSeats).toHaveBeenCalledTimes(2);
    });

    it('отклоняет заказ, если одно и то же место указано дважды', async () => {
      const tickets = [makeTicket({ seat: 3 }), makeTicket({ seat: 3 })];

      await expect(service.create(makeOrder(tickets))).rejects.toThrow(
        BadRequestException,
      );
      expect(repository.takeSeats).not.toHaveBeenCalled();
    });

    it('отклоняет заказ, если ряд выходит за границы зала', async () => {
      const tickets = [makeTicket({ row: session.rows + 1 })];

      await expect(service.create(makeOrder(tickets))).rejects.toThrow(
        BadRequestException,
      );
      expect(repository.takeSeats).not.toHaveBeenCalled();
    });

    it('отклоняет заказ, если место выходит за границы зала', async () => {
      const tickets = [makeTicket({ seat: session.seats + 1 })];

      await expect(service.create(makeOrder(tickets))).rejects.toThrow(
        BadRequestException,
      );
      expect(repository.takeSeats).not.toHaveBeenCalled();
    });

    it('отклоняет заказ, если фильма не существует', async () => {
      repository.findSchedule.mockResolvedValue(null);

      await expect(service.create(makeOrder([makeTicket()]))).rejects.toThrow(
        'Фильм с id film-1 не найден',
      );
    });

    it('отклоняет заказ, если сеанса не существует', async () => {
      const tickets = [makeTicket({ session: 'unknown' })];

      await expect(service.create(makeOrder(tickets))).rejects.toThrow(
        'Сеанс с id unknown не найден',
      );
    });

    it('отклоняет заказ, если выбранные места уже заняты', async () => {
      repository.takeSeats.mockResolvedValue(false);

      await expect(service.create(makeOrder([makeTicket()]))).rejects.toThrow(
        'Выбранные места уже заняты',
      );
    });

    it('освобождает уже занятые места, если один из сеансов заказа не удалось занять', async () => {
      repository.findSchedule.mockResolvedValue([
        session,
        { ...session, id: 'session-2' },
      ]);
      repository.takeSeats
        .mockResolvedValueOnce(true)
        .mockResolvedValueOnce(false);
      const first = makeTicket({ session: 'session-1' });
      const second = makeTicket({ session: 'session-2' });

      await expect(service.create(makeOrder([first, second]))).rejects.toThrow(
        BadRequestException,
      );

      expect(repository.releaseSeats).toHaveBeenCalledTimes(1);
      expect(repository.releaseSeats).toHaveBeenCalledWith(
        'film-1',
        'session-1',
        [first],
      );
    });
  });
});
