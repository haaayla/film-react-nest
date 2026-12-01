import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { film, session } from '../../test/fixtures';
import { ListResponseDto } from '../common/dto/list-response.dto';
import { FilmDto, ScheduleDto } from './dto/films.dto';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

const filmsResponse: ListResponseDto<FilmDto> = { total: 1, items: [film] };

const scheduleResponse: ListResponseDto<ScheduleDto> = {
  total: 1,
  items: [session],
};

describe('FilmsController', () => {
  let controller: FilmsController;
  let service: jest.Mocked<Pick<FilmsService, 'findAll' | 'findSchedule'>>;

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
      findSchedule: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [{ provide: FilmsService, useValue: service }],
    }).compile();

    controller = moduleRef.get(FilmsController);
  });

  describe('findAll', () => {
    it('возвращает список фильмов, полученный от сервиса', async () => {
      service.findAll.mockResolvedValue(filmsResponse);

      const result = await controller.findAll();

      expect(result).toBe(filmsResponse);
      expect(service.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('findSchedule', () => {
    it('возвращает расписание, полученное от сервиса', async () => {
      service.findSchedule.mockResolvedValue(scheduleResponse);

      const result = await controller.findSchedule('film-1');

      expect(result).toBe(scheduleResponse);
    });

    it('передаёт сервису id фильма из адреса', async () => {
      service.findSchedule.mockResolvedValue(scheduleResponse);

      await controller.findSchedule('film-1');

      expect(service.findSchedule).toHaveBeenCalledWith('film-1');
    });

    it('не скрывает ошибку NotFoundException, выброшенную сервисом', async () => {
      service.findSchedule.mockRejectedValue(new NotFoundException());

      await expect(controller.findSchedule('unknown')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
