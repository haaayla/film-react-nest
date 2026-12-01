import { NotFoundException } from '@nestjs/common';
import { film, session } from '../../test/fixtures';
import { FilmsRepository } from '../repository/films.repository';
import { FilmsService } from './films.service';

describe('FilmsService', () => {
  let service: FilmsService;
  let repository: jest.Mocked<FilmsRepository>;

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      findSchedule: jest.fn(),
      takeSeats: jest.fn(),
      releaseSeats: jest.fn(),
    };
    service = new FilmsService(repository);
  });

  describe('findAll', () => {
    it('возвращает список фильмов вместе с их количеством', async () => {
      repository.findAll.mockResolvedValue([film, { ...film, id: 'film-2' }]);

      const result = await service.findAll();

      expect(result).toEqual({
        total: 2,
        items: [film, { ...film, id: 'film-2' }],
      });
    });

    it('возвращает пустой список, если фильмов нет', async () => {
      repository.findAll.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual({ total: 0, items: [] });
    });
  });

  describe('findSchedule', () => {
    it('возвращает расписание фильма вместе с количеством сеансов', async () => {
      repository.findSchedule.mockResolvedValue([session]);

      const result = await service.findSchedule('film-1');

      expect(result).toEqual({ total: 1, items: [session] });
    });

    it('запрашивает расписание у репозитория по id фильма', async () => {
      repository.findSchedule.mockResolvedValue([session]);

      await service.findSchedule('film-1');

      expect(repository.findSchedule).toHaveBeenCalledWith('film-1');
    });

    it('возвращает пустое расписание, если у фильма нет сеансов', async () => {
      repository.findSchedule.mockResolvedValue([]);

      const result = await service.findSchedule('film-1');

      expect(result).toEqual({ total: 0, items: [] });
    });

    it('выбрасывает NotFoundException, если фильма не существует', async () => {
      repository.findSchedule.mockResolvedValue(null);

      await expect(service.findSchedule('unknown')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
