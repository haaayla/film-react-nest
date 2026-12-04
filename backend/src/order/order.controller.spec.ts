import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { makeOrder, makeTicket } from '../../test/fixtures';
import { ListResponseDto } from '../common/dto/list-response.dto';
import { OrderResultDto } from './dto/order.dto';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

const order = makeOrder([makeTicket()]);

const orderResponse: ListResponseDto<OrderResultDto> = {
  total: 1,
  items: [{ ...order.tickets[0], id: 'ticket-1' }],
};

describe('OrderController', () => {
  let controller: OrderController;
  let service: jest.Mocked<Pick<OrderService, 'create'>>;

  beforeEach(async () => {
    service = {
      create: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: service }],
    }).compile();

    controller = moduleRef.get(OrderController);
  });

  describe('create', () => {
    it('возвращает результат заказа, полученный от сервиса', async () => {
      service.create.mockResolvedValue(orderResponse);

      const result = await controller.create(order);

      expect(result).toBe(orderResponse);
    });

    it('передаёт сервису заказ из тела запроса', async () => {
      service.create.mockResolvedValue(orderResponse);

      await controller.create(order);

      expect(service.create).toHaveBeenCalledTimes(1);
      expect(service.create).toHaveBeenCalledWith(order);
    });

    it('не скрывает ошибку BadRequestException, выброшенную сервисом', async () => {
      service.create.mockRejectedValue(new BadRequestException());

      await expect(controller.create(order)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
