import { INestApplication, Module } from '@nestjs/common';
import { AbstractLoader, ExpressLoader } from '@nestjs/serve-static';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppConfig, CONFIG } from '../src/app.config.provider';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/app.setup';
import {
  FILMS_REPOSITORY,
  FilmsRepository,
} from '../src/repository/films.repository';
import { RepositoryModule } from '../src/repository/repository.module';
import { film, makeOrder, makeTicket, session } from './fixtures';

const repository: jest.Mocked<FilmsRepository> = {
  findAll: jest.fn(),
  findSchedule: jest.fn(),
  takeSeats: jest.fn(),
  releaseSeats: jest.fn(),
};

@Module({
  providers: [{ provide: FILMS_REPOSITORY, useValue: repository }],
  exports: [FILMS_REPOSITORY],
})
class RepositoryTestingModule {}

const config: AppConfig = {
  port: 3000,
  logger: 'dev',
  database: {
    driver: 'postgres',
    host: 'localhost',
    port: 5432,
    name: 'prac',
    username: 'prac',
    password: 'prac',
  },
};

describe('API афиши (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideModule(RepositoryModule)
      .useModule(RepositoryTestingModule)
      .overrideProvider(CONFIG)
      .useValue(config)
      .overrideProvider(AbstractLoader)
      .useClass(ExpressLoader)
      .compile();

    app = moduleRef.createNestApplication({ logger: false });
    setupApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    repository.findAll.mockResolvedValue([film]);
    repository.findSchedule.mockResolvedValue([session]);
    repository.takeSeats.mockResolvedValue(true);
    repository.releaseSeats.mockResolvedValue(undefined);
  });

  describe('GET /api/afisha/films', () => {
    it('возвращает список фильмов с их количеством', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/afisha/films')
        .expect(200);

      expect(response.body).toEqual({ total: 1, items: [film] });
    });

    it('разрешает запросы с другого домена (CORS)', async () => {
      await request(app.getHttpServer())
        .get('/api/afisha/films')
        .set('Origin', 'https://film.example.com')
        .expect(200)
        .expect('Access-Control-Allow-Origin', '*');
    });
  });

  describe('GET /api/afisha/films/:id/schedule', () => {
    it('возвращает расписание фильма по id из адреса', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/afisha/films/${film.id}/schedule`)
        .expect(200);

      expect(response.body).toEqual({ total: 1, items: [session] });
      expect(repository.findSchedule).toHaveBeenCalledWith(film.id);
    });

    it('отвечает 404, если фильма не существует', async () => {
      repository.findSchedule.mockResolvedValue(null);

      await request(app.getHttpServer())
        .get('/api/afisha/films/unknown/schedule')
        .expect(404);
    });
  });

  describe('POST /api/afisha/order', () => {
    it('создаёт заказ и возвращает билеты с id', async () => {
      const ticket = makeTicket();

      const response = await request(app.getHttpServer())
        .post('/api/afisha/order')
        .send(makeOrder([ticket]))
        .expect(200);

      expect(response.body).toEqual({
        total: 1,
        items: [{ ...ticket, id: expect.any(String) }],
      });
    });

    it('отвечает 400 на заказ с некорректными данными', async () => {
      await request(app.getHttpServer())
        .post('/api/afisha/order')
        .send({ email: 'not-an-email', phone: '', tickets: [] })
        .expect(400);

      expect(repository.takeSeats).not.toHaveBeenCalled();
    });

    it('отвечает 400, если выбранные места уже заняты', async () => {
      repository.takeSeats.mockResolvedValue(false);

      await request(app.getHttpServer())
        .post('/api/afisha/order')
        .send(makeOrder([makeTicket()]))
        .expect(400);
    });
  });

  describe('статические файлы', () => {
    it('отдаёт изображения афиши из папки public по адресу /content', async () => {
      await request(app.getHttpServer())
        .get('/content/afisha/bg1c.jpg')
        .expect(200)
        .expect('Content-Type', /image\/jpeg/);
    });

    it('отвечает 404 на несуществующий маршрут API', async () => {
      await request(app.getHttpServer()).get('/api/afisha/unknown').expect(404);
    });
  });
});
