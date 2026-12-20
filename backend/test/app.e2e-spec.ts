import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('/auth/login (POST) returns JWT and allows /tasks (POST)', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'admin', password: 'password123' })
      .expect(200);

    expect(typeof loginRes.body.access_token).toBe('string');

    const taskRes = await request(app.getHttpServer())
      .post('/tasks')
      .set('Authorization', `Bearer ${loginRes.body.access_token}`)
      .send({
        title: 'Kerjakan TP 13',
        description: 'Integrasi AI',
        priority: 'high',
      })
      .expect(201);

    expect(taskRes.body.title).toBe('Kerjakan TP 13');
    expect(taskRes.body.priority).toBe('high');
  });

  afterEach(async () => {
    await app.close();
  });
});
