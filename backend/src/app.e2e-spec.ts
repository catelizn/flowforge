import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

describe('App (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/health (GET)', () => {
    return request(app.getHttpServer()).get('/health').expect(200);
  });

  it('registers a user and protects /workflows', async () => {
    const email = `e2e-${Date.now()}@flowforge.local`;

    const register = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: 'supersecret123', name: 'E2E' })
      .expect(201);

    expect(register.body.access_token).toBeDefined();

    await request(app.getHttpServer()).get('/workflows').expect(401);

    const { access_token } = register.body;

    const created = await request(app.getHttpServer())
      .post('/workflows')
      .set('Authorization', `Bearer ${access_token}`)
      .send({ name: 'E2E workflow', definition: { nodes: [], edges: [] } })
      .expect(201);

    const list = await request(app.getHttpServer())
      .get('/workflows')
      .set('Authorization', `Bearer ${access_token}`)
      .expect(200);

    expect(list.body.meta.total).toBeGreaterThanOrEqual(1);

    await request(app.getHttpServer())
      .delete(`/workflows/${created.body.id}`)
      .set('Authorization', `Bearer ${access_token}`)
      .expect(200);
  });
});
